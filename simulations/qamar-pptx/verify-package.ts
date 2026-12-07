import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { DOMParser } from "@xmldom/xmldom";
import JSZip from "jszip";

export async function verifyPackage(bytes: Uint8Array): Promise<{ xmlPartCount: number }> {
  const zip = await JSZip.loadAsync(bytes, { checkCRC32: true });
  const parser = new DOMParser({
    onError(level, message) {
      throw new Error(`${level}: ${message}`);
    },
  });

  const xmlParts = Object.values(zip.files).filter(
    (part) => !part.dir && /\.(xml|rels)$/.test(part.name),
  );

  for (const part of xmlParts) {
    try {
      const bytes = await part.async("uint8array");
      parser.parseFromString(decodeXml(bytes), "application/xml");
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid XML in ${part.name}: ${detail}`, { cause: error });
    }
  }

  return { xmlPartCount: xmlParts.length };
}

function decodeXml(bytes: Uint8Array): string {
  // XML may identify UTF-16 with a BOM or with the byte order of its opening '<'.
  const [first, second] = bytes;
  if ((first === 0xff && second === 0xfe) || (first === 0x3c && second === 0)) {
    return new TextDecoder("utf-16le", { fatal: true }).decode(bytes);
  }
  if ((first === 0xfe && second === 0xff) || (first === 0 && second === 0x3c)) {
    return new TextDecoder("utf-16be", { fatal: true }).decode(bytes);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const file = process.argv[2] ?? "qamar-synthetic.pptx";
    const { xmlPartCount } = await verifyPackage(await readFile(file));
    console.log(
      `ZIP checksums passed. All ${xmlPartCount} XML and relationship entries are well-formed.`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
