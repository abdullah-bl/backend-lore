import { basename, join, resolve } from "node:path";

import PocketBase from "pocketbase";

import type { TypedPocketBase } from "./types.ts";

interface FilmLutsFile {
	sampleSources: string[];
	filmLUTs: FilmLutEntry[];
}

interface FilmLutEntry {
	name: string;
	lut_file: string;
	category: string;
	samples: string[];
}

function requireEnv(name: string): string {
	const v = process.env[name];
	if (!v?.trim()) throw new Error(`Missing required environment variable: ${name}`);
	return v.trim();
}

function parseLimit(): number | undefined {
	for (const arg of process.argv.slice(2)) {
		if (arg.startsWith("--limit=")) {
			const n = Number.parseInt(arg.slice("--limit=".length), 10);
			if (!Number.isFinite(n) || n < 1) throw new Error(`Invalid --limit: ${arg}`);
			return n;
		}
	}
	return undefined;
}

async function findFilmByName(pb: TypedPocketBase, name: string) {
	const filter = pb.filter("name = {:name}", { name });
	const { items } = await pb.collection("films").getList(1, 1, { filter });
	return items[0] ?? null;
}

async function pathToFile(absolutePath: string, filename: string): Promise<File> {
	const f = Bun.file(absolutePath);
	const buf = await f.arrayBuffer();
	const type = f.type && f.type.length > 0 ? f.type : "application/octet-stream";
	return new File([buf], filename, { type });
}

function buildFilmFormData(entry: FilmLutEntry, lutFile: File, sampleFiles: File[]): FormData {
	const fd = new FormData();
	fd.append("name", entry.name);
	fd.append("category", entry.category);
	fd.append("active", "true");
	fd.append("fav", "false");
	fd.append("lut", lutFile);
	for (const s of sampleFiles) fd.append("samples", s);
	return fd;
}

async function main() {
	const url = requireEnv("POCKETBASE_URL").replace(/\/+$/, "");
	const email = requireEnv("POCKETBASE_ADMIN_EMAIL");
	const password = requireEnv("POCKETBASE_ADMIN_PASSWORD");
	const limit = parseLimit();

	const baseDir = process.env.FILM_ASSETS_DIR?.trim()
		? resolve(process.env.FILM_ASSETS_DIR.trim())
		: join(import.meta.dir, "data");

	const jsonPath = join(baseDir, "film_luts.json");
	const jsonFile = Bun.file(jsonPath);
	if (!(await jsonFile.exists())) {
		throw new Error(`film_luts.json not found at ${jsonPath}`);
	}

	const raw = (await jsonFile.json()) as FilmLutsFile;
	if (!Array.isArray(raw.filmLUTs)) {
		throw new Error("film_luts.json: expected filmLUTs array");
	}

	const pb = new PocketBase(url) as TypedPocketBase;
	await pb.collection("_superusers").authWithPassword(email, password);

	let entries = raw.filmLUTs;
	if (limit !== undefined) entries = entries.slice(0, limit);

	let created = 0;
	let updated = 0;
	let skipped = 0;

	for (const entry of entries) {
		const lutAbs = join(baseDir, entry.lut_file);
		if (!(await Bun.file(lutAbs).exists())) {
			console.warn(`skip (missing lut): ${entry.name} -> ${lutAbs}`);
			skipped++;
			continue;
		}

		const sampleFiles: File[] = [];
		let samplesOk = true;
		for (const rel of entry.samples) {
			const abs = join(baseDir, rel);
			if (!(await Bun.file(abs).exists())) {
				console.warn(`skip (missing sample): ${entry.name} -> ${abs}`);
				samplesOk = false;
				break;
			}
			sampleFiles.push(await pathToFile(abs, basename(rel)));
		}
		if (!samplesOk) {
			skipped++;
			continue;
		}

		const lutFile = await pathToFile(lutAbs, basename(entry.lut_file));
		const fd = buildFilmFormData(entry, lutFile, sampleFiles);

		const existing = await findFilmByName(pb, entry.name);
		if (existing) {
			await pb.collection("films").update(existing.id, fd);
			updated++;
			console.log(`updated: ${entry.name}`);
		} else {
			await pb.collection("films").create(fd);
			created++;
			console.log(`created: ${entry.name}`);
		}
	}

	console.log(`done: created=${created} updated=${updated} skipped=${skipped}`);
	pb.authStore.clear();
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
