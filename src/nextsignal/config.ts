import { createConfig, envConfigProvider, jsonConfigProvider } from "@gotch/nextsignal";

export const config = createConfig({
  providers: [jsonConfigProvider("config/default.json"), envConfigProvider()],
});

export async function requireConfig(path: string): Promise<string> {
  await config.load();
  const value = config.require<string>(path);

  if (value.trim() === "") {
    throw new Error(`Missing required config value: ${path}`);
  }

  return value;
}
