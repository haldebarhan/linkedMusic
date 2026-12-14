import dotenv from "dotenv";
import path from "path";
import fs from "fs";

const rootDir = process.cwd();

// Chargement initial de NODE_ENV depuis .env
const defaultEnvPath = path.resolve(rootDir, ".env");

const defaultEnv = fs.existsSync(defaultEnvPath)
  ? dotenv.parse(fs.readFileSync(defaultEnvPath))
  : {};

const nodeEnv = process.env.NODE_ENV || defaultEnv.NODE_ENV || "development";

// Fichier spécifique à l'environnement
const envPath = path.resolve(rootDir, `.env.${nodeEnv}`);

// Chargement par ordre de priorité
const envFiles = [envPath, defaultEnvPath];

for (const file of envFiles) {
  if (fs.existsSync(file)) {
    const result = dotenv.config({
      path: file,
      override: false,
    });

    if (result.error) {
      throw result.error;
    }

    console.info(`✅ Configuration chargée : ${file}`);
  }
}

process.env.NODE_ENV = nodeEnv;

/**
 * Vérifie si une variable d'environnement requise est définie.
 * @param {string} key - Clé de l'environnement
 * @returns {string} - Valeur de la variable
 * @throws {Error} - Si la variable est manquante
 */
const getEnv = (key: string, required: boolean = true): string => {
  const value = process.env[key];

  if (!value?.trim() && required) {
    throw new Error(
      `❌ Erreur: La variable d'environnement '${key}' est requise mais non définie.`,
    );
  }

  return value ?? "";
};

export const ENV = {
  NODE_ENV: getEnv("NODE_ENV", false) || "dev",
  PORT: getEnv("PORT", false) || "3000",
  SERVER_URL: getEnv("SERVER_URL"),
  LOG_LEVEL: getEnv("LOG_LEVEL"),
  BASE_URL: getEnv("BASE_URL"),
  LOGGING_SERVER_HOST: getEnv("LOGGING_SERVER_HOST"),

  // JWT
  TOKEN_SECRET: getEnv("TOKEN_SECRET"),

  // Base de données
  DATABASE_URL: getEnv("DATABASE_URL"),
  FRONTEND_URL: getEnv("FRONTEND_URL"),
  ADMIN_URL: getEnv("ADMIN_URL"),

  // MAIL
  MAILER_API_KEY: getEnv("MAILER_API_KEY", true),
  MAILER_PASS: getEnv("MAILER_PASS", true),
  MAILER_USER: getEnv("MAILER_USER", true),
  MAILER_HOST: getEnv("MAILER_HOST", true),
  MAILER_PORT: getEnv("MAILER_PORT", true),
  MAILER_API_URL: getEnv("MAILER_API_URL", true),
  MAILER_SENDER: getEnv("MAILER_SENDER", true),
  MAILER_SENDER_NAME: getEnv("MAILER_SENDER_NAME", true),
  MAILLER_CONFIRME_RP_TEMPLATE_ID: getEnv(
    "MAILLER_CONFIRME_RP_TEMPLATE_ID",
    true,
  ),
  MAILLER_RP_TEMPLATE_ID: getEnv("MAILLER_RP_TEMPLATE_ID", true),
  MAILER_TEMPLATE_ID: getEnv("MAILER_TEMPLATE_ID", true),
  SUPPORT_EMAIL: getEnv("SUPPORT_EMAIL", true),

  // FIREBASE
  FIREBASE_SERVICE_ACCOUNT: getEnv("FIREBASE_SERVICE_ACCOUNT"),
  FIREBASE_API_KEY: getEnv("FIREBASE_API_KEY"),
  FIREBASE_AUTH_DOMAIN: getEnv("FIREBASE_AUTH_DOMAIN"),
  FIREBASE_PROJECT_ID: getEnv("FIREBASE_PROJECT_ID"),

  REDIS_URL: getEnv("REDIS_URL", true),
  QUEUE_PREFIX: getEnv("QUEUE_PREFIX"),

  // AMAZON S3
  AWS_REGION: getEnv("AWS_REGION", true),
  AWS_ACCESS_KEY_ID: getEnv("AWS_ACCESS_KEY_ID", true),
  AWS_SECRET_ACCESS_KEY: getEnv("AWS_SECRET_ACCESS_KEY", true),
  AWS_S3_DEFAULT_BUCKET: getEnv("AWS_S3_DEFAULT_BUCKET", true),

  AWS_ENDPOINT: getEnv("AWS_ENDPOINT", false),
  AWS_S3_FORCE_PATH_STYLE: getEnv("AWS_S3_FORCE_PATH_STYLE", false),
  STORAGE_DRIVER: getEnv("STORAGE_DRIVER", false),

  // JEKO
  JEKO_KEY_ID: getEnv("JEKO_KEY_ID", true),
  JEKO_API_KEY: getEnv("JEKO_API_KEY", true),
  JEKO_WEBHOOK_URL: getEnv("JEKO_WEBHOOK_URL", true),
  JEKO_STORE_ID: getEnv("JEKO_STORE_ID", true),
  JEKO_BASE_URL: getEnv("JEKO_BASE_URL", true),
  JEKO_WEBHOOK_SECRET: getEnv("JEKO_WEBHOOK_SECRET", true),
};
