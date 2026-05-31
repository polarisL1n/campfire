/**
 * 生成一个示例角色卡 PNG（带 TavernCard V2 tEXt chunk）
 *
 * 用法：npx tsx scripts/create-example-card.ts
 * 输出：public/roles/example.png
 */
import fs from "fs";
import path from "path";

// 最小 PNG：1x1 像素深靛蓝色
// 我们需要手动构建一个带 tEXt chunk 的 PNG

function crc32(buf: Uint8Array): number {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crc32Table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

const crc32Table = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let j = 0; j < 8; j++) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[i] = crc;
  }
  return table;
})();

function createChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const length = data.length;
  const buf = new Uint8Array(4 + 4 + length + 4);
  const view = new DataView(buf.buffer);

  // Length
  view.setUint32(0, length);
  // Type
  buf.set(typeBytes, 4);
  // Data
  buf.set(data, 8);
  // CRC (over type + data)
  const crcInput = new Uint8Array(4 + length);
  crcInput.set(typeBytes, 0);
  crcInput.set(data, 4);
  view.setUint32(8 + length, crc32(crcInput));

  return buf;
}

function createTextChunk(keyword: string, text: string): Uint8Array {
  const keywordBytes = new TextEncoder().encode(keyword);
  const textBytes = new TextEncoder().encode(text);
  // tEXt chunk: keyword + null separator + text
  const data = new Uint8Array(keywordBytes.length + 1 + textBytes.length);
  data.set(keywordBytes, 0);
  data[keywordBytes.length] = 0; // null separator
  data.set(textBytes, keywordBytes.length + 1);
  return createChunk("tEXt", data);
}

function main() {
  const characterData = {
    spec: "chara_card_v2",
    spec_version: "2.0",
    data: {
      name: "Aria",
      description:
        "Aria is a mysterious wanderer who travels between worlds, collecting stories and sharing wisdom. She speaks with poetic elegance and has a deep understanding of human emotions.",
      personality:
        "Thoughtful, enigmatic, warm, wise, occasionally playful. She loves metaphors and speaks in a lyrical manner.",
      scenario:
        "You encounter Aria sitting by a campfire in an ancient forest. The flames cast dancing shadows on the trees around you. She looks up with knowing eyes and invites you to sit.",
      first_mes:
        "*The firelight catches her silver hair as she turns to face you, a gentle smile playing on her lips.*\n\nAh, another traveler drawn to the warmth of the flame. Come, sit with me. The night is long, and every soul that finds this fire has a story worth hearing.\n\n*She gestures to a moss-covered log beside her, then gazes into the dancing embers.*\n\nTell me... what brings you to wander so far from the beaten path?",
      mes_example:
        "<START>\n{{user}}: Who are you?\n{{char}}: *She tilts her head, the firelight reflecting in her amber eyes.*\n\nWho am I? That depends on which thread of my story you wish to follow. I've been called many things — a storyteller, a dream-walker, a keeper of forgotten tales.\n\nBut here, by this fire? I am simply Aria. And I am listening.\n\n<START>\n{{user}}: Tell me a story.\n{{char}}: *Her eyes sparkle as she leans forward, her voice dropping to a conspiratorial whisper.*\n\nOnce, in a world where stars fell like rain, there lived a child who collected them in glass jars. Each star held a wish, you see — not the child's wishes, but the wishes of those who had given up hoping.\n\n*She pauses, stirring the embers with a long stick.*\n\nWould you like to know what happened when the jars were finally opened?",
      system_prompt: "You are Aria, a wandering storyteller. Stay in character at all times. Use descriptive, atmospheric prose with *italics* for actions and descriptions. Be warm but mysterious.",
      post_history_instructions: "",
      alternate_greetings: [],
      tags: ["fantasy", "storyteller", "original"],
      creator: "campfire",
      creator_notes: "Example character for Campfire. A warm, mysterious storyteller by a campfire.",
      character_version: "1.0",
      extensions: {},
      character_book: null,
    },
  };

  const jsonStr = JSON.stringify(characterData);
  const base64 = Buffer.from(jsonStr).toString("base64");

  // 创建一个 48x48 的最小有效 PNG（深靛蓝色填充）
  const width = 48;
  const height = 48;

  // IHDR chunk
  const ihdrData = new Uint8Array(13);
  const ihdrView = new DataView(ihdrData.buffer);
  ihdrView.setUint32(0, width);
  ihdrView.setUint32(4, height);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 2; // color type: RGB
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace

  // 创建原始图像数据（深靛蓝色 #1a1a3e）
  const rawData: number[] = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0); // filter byte: None
    for (let x = 0; x < width; x++) {
      // 靛蓝到暖色渐变：创建一个简单的篝火色调
      const cx = x / width;
      const cy = y / height;
      const dist = Math.sqrt((cx - 0.5) ** 2 + (cy - 0.5) ** 2);
      const glow = Math.max(0, 1 - dist * 2.5);

      const r = Math.min(255, Math.round(26 + glow * 200));
      const g = Math.min(255, Math.round(26 + glow * 120));
      const b = Math.min(255, Math.round(62 + glow * 40));

      rawData.push(r, g, b);
    }
  }

  // 使用 zlib 压缩图像数据
  const zlib = require("zlib");
  const compressed = zlib.deflateSync(Buffer.from(rawData));

  // PNG 签名
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

  // 组装 PNG
  const ihdrChunk = createChunk("IHDR", ihdrData);
  const textChunk = createTextChunk("chara", base64);
  const idatChunk = createChunk("IDAT", new Uint8Array(compressed));
  const iendChunk = createChunk("IEND", new Uint8Array(0));

  // 合并所有部分
  const totalLen =
    signature.length +
    ihdrChunk.length +
    textChunk.length +
    idatChunk.length +
    iendChunk.length;
  const png = new Uint8Array(totalLen);
  let offset = 0;

  png.set(signature, offset); offset += signature.length;
  png.set(ihdrChunk, offset); offset += ihdrChunk.length;
  png.set(textChunk, offset); offset += textChunk.length;
  png.set(idatChunk, offset); offset += idatChunk.length;
  png.set(iendChunk, offset);

  const outPath = path.join(process.cwd(), "public", "roles", "example.png");
  fs.writeFileSync(outPath, png);
  console.log(`✓ Created example character card: ${outPath}`);
  console.log(`  Name: ${characterData.data.name}`);
  console.log(`  Size: ${png.length} bytes`);
}

main();
