
import "dotenv/config";

import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import mysql from "mysql2/promise";

import { env } from "../src/config/env";

const MIGRATIONS_DIRECTORY = join(
  __dirname,
  "../database/migrations"
);

const MIGRATION_FILE_PATTERN = /^(\d{3})_.+\.sql$/;

const MIGRATION_LOCK_NAME = "keik_schema_migrations";
const MIGRATION_LOCK_TIMEOUT_SECONDS = 30;


function validateMigrationFiles(files: string[]): void {
  if (files.length === 0) {
    throw new Error("No se encontraron archivos de migración.");
  }

  const versions = files.map((file) => {
    const match = file.match(MIGRATION_FILE_PATTERN);

    if (!match) {
      throw new Error(`Nombre de migración no válido: ${file}`);
    }

    return {
      version: Number(match[1]),
      name: file
    };
  });

  const seenVersions = new Set<number>();

  for (const migration of versions) {
    if (seenVersions.has(migration.version)) {
      throw new Error(
        `Versión de migración duplicada: ${migration.version}.`
      );
    }

    seenVersions.add(migration.version);
  }

  if (versions[0].version !== 0) {
    throw new Error(
      "La secuencia de migraciones debe comenzar con la versión 000."
    );
  }

  for (let index = 0; index < versions.length; index++) {
    const expectedVersion = index;
    const actualVersion = versions[index].version;

    if (actualVersion !== expectedVersion) {
      throw new Error(
        `Secuencia de migraciones incompleta: se esperaba ` +
        `${String(expectedVersion).padStart(3, "0")}, pero se encontró ` +
        `${String(actualVersion).padStart(3, "0")}.`
      );
    }
  }
}

async function runMigrations(): Promise<void> {
  const connection = await mysql.createConnection({
    host: env.database.host,
    port: env.database.port,
    user: env.database.user,
    password: env.database.password,
    database: env.database.name,
    charset: "utf8mb4",
    multipleStatements: true
  });

  let lockAcquired = false;

  try {
    // Adquirir el bloqueo antes de consultar o ejecutar migraciones.
    const [lockRows] = await connection.execute(
      "SELECT GET_LOCK(?, ?) AS lock_acquired",
      [MIGRATION_LOCK_NAME, MIGRATION_LOCK_TIMEOUT_SECONDS]
    );

    lockAcquired =
      Number(
        (lockRows as Array<{ lock_acquired: number | null }>)[0]
          ?.lock_acquired
      ) === 1;

    if (!lockAcquired) {
      throw new Error(
        "No fue posible obtener el bloqueo de migraciones. " +
        "Puede existir otra ejecución activa o haberse agotado el tiempo de espera."
      );
    }

    console.log("[BLOQUEO] Exclusividad de migraciones adquirida.");

    const files = (await readdir(MIGRATIONS_DIRECTORY))
  .filter((file) => file.endsWith(".sql"))
  .sort((a, b) => a.localeCompare(b, "en"));

validateMigrationFiles(files);

for (const file of files) {
  const sql = await readFile(
    join(MIGRATIONS_DIRECTORY, file),
    "utf8"
  );

  if (!sql.trim()) {
    throw new Error(
      `La migración ${file} está vacía. Se canceló la validación previa.`
    );
  }
}

console.log(
  `[VALIDACIÓN] ${files.length} archivos SQL revisados correctamente.`
);

await validateMigrationHistory(connection, files);

    for (const file of files) {
      const match = file.match(MIGRATION_FILE_PATTERN);

      if (!match) {
        continue;
      }

      const version = match[1];
      const migrationName = basename(file);
      const sql = await readFile(
        join(MIGRATIONS_DIRECTORY, file),
        "utf8"
      );

      if (!sql.trim()) {
        throw new Error(`La migración ${migrationName} está vacía.`);
      }

      const checksum = createHash("sha256")
        .update(sql, "utf8")
        .digest("hex");

      const [tableRows] = await connection.query(
        `SELECT COUNT(*) AS table_count
         FROM information_schema.tables
         WHERE table_schema = DATABASE()
           AND table_name = 'schema_migrations'`
      );

      const tableExists =
        Number(
          (tableRows as Array<{ table_count: number }>)[0].table_count
        ) > 0;

      if (!tableExists && version !== "000") {
        throw new Error(
          "No existe schema_migrations. La primera migración debe ser la 000."
        );
      }

      if (tableExists) {
        const [existingRows] = await connection.execute(
          `SELECT migration_name, checksum
           FROM schema_migrations
           WHERE version = ?`,
          [version]
        );

        const existing = (
          existingRows as Array<{
            migration_name: string;
            checksum: string;
          }>
        )[0];

        if (existing) {
          if (
            existing.migration_name !== migrationName ||
            existing.checksum !== checksum
          ) {
            throw new Error(
              `La migración ${migrationName} ya fue registrada, ` +
              "pero su nombre o checksum no coincide. " +
              "Se detuvo la ejecución para proteger el esquema."
            );
          }

          console.log(`[OMITIDA] ${migrationName} ya está aplicada.`);
          continue;
        }
      }

      console.log(`[EJECUTANDO] ${migrationName}`);

      await connection.query(sql);

      await connection.execute(
        `INSERT INTO schema_migrations
          (version, migration_name, checksum)
         VALUES (?, ?, ?)`,
        [version, migrationName, checksum]
      );

      console.log(`[APLICADA] ${migrationName}`);
    }

    console.log("Proceso de migraciones finalizado correctamente.");
  } finally {
    try {
      if (lockAcquired) {
        try {
          const [releaseRows] = await connection.execute(
            "SELECT RELEASE_LOCK(?) AS lock_released",
            [MIGRATION_LOCK_NAME]
          );

          const released =
            Number(
              (releaseRows as Array<{ lock_released: number | null }>)[0]
                ?.lock_released
            ) === 1;

          if (released) {
            console.log("[BLOQUEO] Exclusividad de migraciones liberada.");
          } else {
            console.error(
              "[ADVERTENCIA] No se pudo confirmar la liberación del bloqueo."
            );
          }
        } catch (error) {
          console.error(
            "[ADVERTENCIA] Error al liberar el bloqueo de migraciones:",
            error
          );
        }
      }
    } finally {
      await connection.end();
    }
  }
}



async function validateMigrationHistory(
  connection: mysql.Connection,
  files: string[]
): Promise<void> {
  const [tableRows] = await connection.query(
    `SELECT COUNT(*) AS table_count
     FROM information_schema.tables
     WHERE table_schema = DATABASE()
       AND table_name = 'schema_migrations'`
  );

  const tableExists =
    Number(
      (tableRows as Array<{ table_count: number }>)[0].table_count
    ) > 0;

  if (!tableExists) {
    if (files[0] !== "000_create_schema_migrations.sql") {
      throw new Error(
        "No existe schema_migrations y no se encontró la migración inicial 000."
      );
    }

    return;
  }

  const [historyRows] = await connection.execute(
    `SELECT version, migration_name, checksum
     FROM schema_migrations
     ORDER BY version ASC`
  );

  const history = historyRows as Array<{
    version: string;
    migration_name: string;
    checksum: string;
  }>;

  const filesByVersion = new Map(
    files.map((file) => [file.slice(0, 3), file])
  );

  for (let index = 0; index < history.length; index++) {
    const record = history[index];

    if (!/^\d{3}$/.test(record.version)) {
      throw new Error(
        `Versión inválida en schema_migrations: ${record.version}.`
      );
    }

    const expectedVersion = String(index).padStart(3, "0");

    if (record.version !== expectedVersion) {
      throw new Error(
        `Historial incompleto: se esperaba ${expectedVersion}, ` +
        `pero se encontró ${record.version}.`
      );
    }

    const localFile = filesByVersion.get(record.version);

    if (!localFile) {
      throw new Error(
        `La migración ${record.version} está registrada en la base de datos, ` +
        "pero su archivo SQL no existe localmente."
      );
    }

    if (record.migration_name !== localFile) {
      throw new Error(
        `El nombre de la migración ${record.version} no coincide ` +
        "con el archivo local."
      );
    }

    if (!/^[a-f0-9]{64}$/.test(record.checksum)) {
      throw new Error(
        `Checksum inválido en el historial para la versión ${record.version}.`
      );
    }

    const sql = await readFile(
      join(MIGRATIONS_DIRECTORY, localFile),
      "utf8"
    );

    if (!sql.trim()) {
      throw new Error(`La migración ${localFile} está vacía.`);
    }

    const localChecksum = createHash("sha256")
      .update(sql, "utf8")
      .digest("hex");

    if (localChecksum !== record.checksum) {
      throw new Error(
        `El checksum de ${localFile} no coincide con el historial. ` +
        "Se detuvo el proceso para proteger la base de datos."
      );
    }
  }

  console.log(
    `[HISTORIAL] ${history.length} migraciones registradas verificadas correctamente.`
  );
}

runMigrations().catch((error: unknown) => {
  console.error("Error durante las migraciones:", error);
  process.exitCode = 1;
});
