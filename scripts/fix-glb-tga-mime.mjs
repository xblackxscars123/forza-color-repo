#!/usr/bin/env node
/**
 * Fix GLB files that have embedded TGA textures with mimeType "image/unknown".
 * Three.js needs "image/tga" to route to TGALoader.
 *
 * Usage: node scripts/fix-glb-tga-mime.mjs [path/to/model.glb]
 */

import fs from 'fs'

const filePath = process.argv[2]
if (!filePath) {
  console.error('Usage: node scripts/fix-glb-tga-mime.mjs <path-to-glb>')
  process.exit(1)
}

const buf = fs.readFileSync(filePath)
const magic = buf.readUInt32LE(0)
const version = buf.readUInt32LE(4)

if (magic !== 0x46546c67 || version !== 2) {
  console.error('Not a valid GLB 2.0 file')
  process.exit(1)
}

let offset = 12
let modified = false

while (offset < buf.length) {
  const chunkLen = buf.readUInt32LE(offset)
  const chunkType = buf.readUInt32LE(offset + 4)

  if (chunkType === 0x4e4f534a) {
    // JSON chunk
    const jsonStr = buf.toString('utf8', offset + 8, offset + 8 + chunkLen)
    const gltf = JSON.parse(jsonStr)

    if (gltf.images) {
      let changed = false
      for (const img of gltf.images) {
        if (img.mimeType === 'image/unknown') {
          img.mimeType = 'image/tga'
          changed = true
        }
      }
      if (changed) {
        const newJson = JSON.stringify(gltf)
        const newBuf = Buffer.from(newJson, 'utf8')
        const padding = (4 - (newBuf.length % 4)) % 4
        const paddedLen = newBuf.length + padding

        // Build new file
        const header = Buffer.alloc(12)
        header.writeUInt32LE(0x46546c67, 0) // magic
        header.writeUInt32LE(2, 4)           // version
        header.writeUInt32LE(12 + 8 + paddedLen + (buf.length - offset - 8 - chunkLen), 8) // total length

        const jsonChunkHeader = Buffer.alloc(8)
        jsonChunkHeader.writeUInt32LE(paddedLen, 0)
        jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4)

        const jsonChunk = Buffer.concat([newBuf, Buffer.alloc(padding, 0x20)])

        const rest = buf.subarray(offset + 8 + chunkLen)

        const output = Buffer.concat([header, jsonChunkHeader, jsonChunk, rest])
        fs.writeFileSync(filePath, output)
        console.log(`Fixed ${gltf.images.filter(i => i.mimeType === 'image/tga').length} TGA textures in ${filePath}`)
        modified = true
      }
    }
    break
  }

  offset += 8 + chunkLen
}

if (!modified) {
  console.log('No changes needed for', filePath)
}