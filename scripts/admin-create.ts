import "dotenv/config";

import argon2 from "argon2";
import { createInterface } from "node:readline/promises";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import pool from "../src/config/database";

const BOOTSTRAP_LOCK = "keik_admin_initial_bootstrap";

interface LockRow extends RowDataPacket {
  acquired: number | null;
}

interface CountRow extends RowDataPacket {
  admin_count: number;
}


function readHidden(prompt: string): Promise<string> {
  const stdin = process.stdin;

  if (!stdin.isTTY) {
    return Promise.reject(
      new Error("Se requiere una terminal interactiva para introducir la contraseña.")
    );
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const wasPaused = stdin.isPaused();
    const previousEncoding = stdin.readableEncoding ?? undefined;

    process.stdout.write(prompt);
    stdin.setEncoding("utf8");
    stdin.setRawMode(true);
    stdin.resume();

    const finish = (error?: Error) => {
      stdin.off("data", onData);

      try {
        stdin.setRawMode(false);
        stdin.setEncoding(previousEncoding);
        if (wasPaused) stdin.pause();
      } finally {
        process.stdout.write("\n");
      }

      if (error) {
        reject(error);
      } else {
        resolve(value);
      }
    };

    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          finish(new Error("Operación cancelada por el usuario."));
          return;
        }

        if (character === "\r" || character === "\n") {
          finish();
          return;
        }

        if (character === "\u0008" || character === "\u007f") {
          value = value.slice(0, -1);
          continue;
        }

        if (character === "\u0015") {
          value = "";
          continue;
        }

        if (character >= " " && character !== "\u007f") {
          value += character;
        }
      }
    };

    stdin.on("data", onData);
  });
}


async function main(): Promise<void> {
  let connection: Awaited<ReturnType<typeof pool.getConnection>> | null = null;
  let lockAcquired = false;

  try {
    const readline = createInterface({
      input: process.stdin,
      output: process.stdout
    });

    let username: string;

    try {
      username = (await readline.question("Nombre del administrador: ")).trim();
    } finally {
      readline.close();
    }

    if (username.length < 3 || username.length > 80) {
      throw new Error("El usuario debe tener entre 3 y 80 caracteres.");
    }

    let password = await readHidden("Contraseña (12 a 128 caracteres): ");

if (password.length < 12 || password.length > 128) {
  password = "";
  throw new Error("La contraseña debe tener entre 12 y 128 caracteres.");
}

let confirmation = await readHidden("Confirma la contraseña: ");

if (password !== confirmation) {
  password = "";
  confirmation = "";
  throw new Error("Las contraseñas no coinciden.");
}

let passwordHash: string;

try {
  passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
    hashLength: 32
  });
} finally {
  password = "";
  confirmation = "";
}

    connection = await pool.getConnection();

    const [lockRows] = await connection.query<LockRow[]>(
      "SELECT GET_LOCK(?, 10) AS acquired",
      [BOOTSTRAP_LOCK]
    );

    if (Number(lockRows[0]?.acquired) !== 1) {
      throw new Error(
        "No se pudo obtener el bloqueo de inicialización. Inténtalo nuevamente."
      );
    }

    lockAcquired = true;

    const [countRows] = await connection.query<CountRow[]>(
      "SELECT COUNT(*) AS admin_count FROM admin_users"
    );

    if (Number(countRows[0]?.admin_count) !== 0) {
      throw new Error(
        "Ya existe al menos un administrador. La inicialización está bloqueada."
      );
    }

    const [insertResult] = await connection.execute<ResultSetHeader>(
      `INSERT INTO admin_users (
        username,
        password_hash,
        is_active
      ) VALUES (?, ?, 1)`,
      [username, passwordHash]
    );

    if (insertResult.affectedRows !== 1) {
      throw new Error("No se pudo confirmar la creación del administrador.");
    }

    console.log("Administrador inicial creado correctamente.");
    console.log(`Usuario: ${username}`);
    console.log("La contraseña no se muestra ni se almacena en texto plano.");
  } finally {
    if (connection) {
      if (lockAcquired) {
        try {
          await connection.query(
            "SELECT RELEASE_LOCK(?)",
            [BOOTSTRAP_LOCK]
          );
        } catch (error) {
          console.error("Advertencia: no se pudo liberar el bloqueo:", error);
        }
      }

      connection.release();
    }

    await pool.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error
    ? error.message
    : "Error desconocido.";

  console.error("No se pudo crear el administrador:", message);
  process.exitCode = 1;
});
