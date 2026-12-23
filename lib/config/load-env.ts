import { loadEnvFiles } from "./files";

// Deferred item 5, AD-30: the first import of a process that reads env files itself (the fictional seed
// and the provisioning command), so lib/db reads DATABASE_URL after them.
loadEnvFiles();
