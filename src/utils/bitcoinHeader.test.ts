import { FIRST_BLOCKS, GENESIS_COINBASE_MESSAGE, GENESIS_COINBASE_TX_HEX } from '@/data/historical-blocks/firstBlocks'
import { asciiRuns, leadingZeroBits, serializeHeader, txidOf, verifyRealBlock } from './bitcoinHeader'

describe('echte Bitcoin-blokken', () => {
  it('header is 80 bytes', () => {
    expect(serializeHeader(FIRST_BLOCKS[0]).length).toBe(80)
  })

  it.each(FIRST_BLOCKS.map((b) => [b.height, b] as const))('blok %i: header hasht naar de bekende block-hash', (_h, b) => {
    expect(verifyRealBlock(b)).toBe(true)
  })

  it('elk blok verwijst naar de hash van zijn voorganger', () => {
    for (let i = 1; i < FIRST_BLOCKS.length; i++) {
      expect(FIRST_BLOCKS[i].prevHash).toBe(FIRST_BLOCKS[i - 1].hash)
      expect(FIRST_BLOCKS[i].height).toBe(i)
    }
  })

  it('genesis block heeft height 0 en geen voorganger', () => {
    expect(FIRST_BLOCKS[0].height).toBe(0)
    expect(FIRST_BLOCKS[0].prevHash).toBe('0'.repeat(64))
  })

  it('genesis coinbase-transactie hasht naar de merkle root en bevat de krantenkop', () => {
    expect(txidOf(GENESIS_COINBASE_TX_HEX)).toBe(FIRST_BLOCKS[0].merkleRoot)
    // de run begint met 'E': de lengtebyte 0x45 (69) vlak voor het bericht
    expect(asciiRuns(GENESIS_COINBASE_TX_HEX).some((r) => r.includes(GENESIS_COINBASE_MESSAGE))).toBe(true)
  })

  it('één veranderde nonce maakt het blok ongeldig', () => {
    expect(verifyRealBlock({ ...FIRST_BLOCKS[1], nonce: FIRST_BLOCKS[1].nonce + 1 })).toBe(false)
  })

  it('telt voorloopnul-bits', () => {
    expect(leadingZeroBits('000000000019d668')).toBe(43) // 10 hex-nullen + "1" (0001)
    expect(leadingZeroBits('00000000839a8e68')).toBe(32)
  })
})
