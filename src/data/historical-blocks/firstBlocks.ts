/**
 * De eerste zes echte Bitcoin-blokken (mainnet).
 *
 * Elk blok is gecontroleerd door de 80-byte header opnieuw op te bouwen en
 * dubbel te hashen met SHA-256: de uitkomst is exact de bekende block-hash.
 * De app doet die controle ook live in de browser (zie utils/bitcoinHeader.ts).
 * Alle blokken bevatten alleen de coinbase-transactie, dus merkle root = txid daarvan.
 *
 * Bronnen: Bitcoin Core chainparams (genesis), blockchain.com en blockchair.com (blokken 1–5).
 */
export interface RealBlock {
  height: number
  hash: string
  prevHash: string
  merkleRoot: string
  /** Unix-tijd (seconden, UTC) */
  time: number
  bits: number
  nonce: number
  version: number
  txCount: number
  /** Ontvanger van de 50 BTC beloning, waar geverifieerd */
  rewardAddress?: string
}

export const GENESIS_COINBASE_MESSAGE = 'The Times 03/Jan/2009 Chancellor on brink of second bailout for banks'

/**
 * De volledige coinbase-transactie van het genesis block (204 bytes).
 * Het bericht hierboven zit letterlijk in de scriptSig. Deze transactie hasht naar de merkle root.
 */
export const GENESIS_COINBASE_TX_HEX =
  '01000000010000000000000000000000000000000000000000000000000000000000000000ffffffff4d04ffff001d0104455468652054696d65732030332f4a616e2f32303039204368616e63656c6c6f72206f6e206272696e6b206f66207365636f6e64206261696c6f757420666f722062616e6b73ffffffff0100f2052a01000000434104678afdb0fe5548271967f1a67130b7105cd6a828e03909a67962e0ea1f61deb649f6bc3f4cef38c4f35504e51ec112de5c384df7ba0b8d578a4c702b6bf11d5fac00000000'

const BITS_2009 = 0x1d00ffff // difficulty 1

export const FIRST_BLOCKS: RealBlock[] = [
  {
    height: 0,
    hash: '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f',
    prevHash: '0000000000000000000000000000000000000000000000000000000000000000',
    merkleRoot: '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b',
    time: 1231006505, // 2009-01-03 18:15:05 UTC
    bits: BITS_2009,
    nonce: 2083236893,
    version: 1,
    txCount: 1,
    rewardAddress: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
  },
  {
    height: 1,
    hash: '00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048',
    prevHash: '000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f',
    merkleRoot: '0e3e2357e806b6cdb1f70b54c3a3a17b6714ee1f0e68bebb44a74b1efd512098',
    time: 1231469665, // 2009-01-09 02:54:25 UTC
    bits: BITS_2009,
    nonce: 2573394689,
    version: 1,
    txCount: 1,
  },
  {
    height: 2,
    hash: '000000006a625f06636b8bb6ac7b960a8d03705d1ace08b1a19da3fdcc99ddbd',
    prevHash: '00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048',
    merkleRoot: '9b0fc92260312ce44e74ef369f5c66bbb85848f2eddd5a7a1cde251e54ccfdd5',
    time: 1231469744, // 2009-01-09 02:55:44 UTC
    bits: BITS_2009,
    nonce: 1639830024,
    version: 1,
    txCount: 1,
  },
  {
    height: 3,
    hash: '0000000082b5015589a3fdf2d4baff403e6f0be035a5d9742c1cae6295464449',
    prevHash: '000000006a625f06636b8bb6ac7b960a8d03705d1ace08b1a19da3fdcc99ddbd',
    merkleRoot: '999e1c837c76a1b7fbb7e57baf87b309960f5ffefbf2a9b95dd890602272f644',
    time: 1231470173, // 2009-01-09 03:02:53 UTC
    bits: BITS_2009,
    nonce: 1844305925,
    version: 1,
    txCount: 1,
    rewardAddress: '1FvzCLoTPGANNjWoUo6jUGuAG3wg1w4YjR',
  },
  {
    height: 4,
    hash: '000000004ebadb55ee9096c9a2f8880e09da59c0d68b1c228da88e48844a1485',
    prevHash: '0000000082b5015589a3fdf2d4baff403e6f0be035a5d9742c1cae6295464449',
    merkleRoot: 'df2b060fa2e5e9c8ed5eaf6a45c13753ec8c63282b2688322eba40cd98ea067a',
    time: 1231470988, // 2009-01-09 03:16:28 UTC
    bits: BITS_2009,
    nonce: 2850094635,
    version: 1,
    txCount: 1,
    rewardAddress: '15ubicBBWFnvoZLT7GiU2qxjRaKJPdkDMG',
  },
  {
    height: 5,
    hash: '000000009b7262315dbf071787ad3656097b892abffd1f95a1a022f896f533fc',
    prevHash: '000000004ebadb55ee9096c9a2f8880e09da59c0d68b1c228da88e48844a1485',
    merkleRoot: '63522845d294ee9b0188ae5cac91bf389a0c3723f084ca1025e7d9cdfe481ce1',
    time: 1231471428, // 2009-01-09 03:23:48 UTC
    bits: BITS_2009,
    nonce: 2011431709,
    version: 1,
    txCount: 1,
    rewardAddress: '1JfbZRwdDHKZmuiZgYArJZhcuuzuw2HuMu',
  },
]

export const BLOCK_SOURCES = [
  { label: 'Bitcoin Core — chainparams.cpp (genesis block)', url: 'https://github.com/bitcoin/bitcoin/blob/master/src/kernel/chainparams.cpp' },
  { label: 'Blockchair — blok 3', url: 'https://blockchair.com/bitcoin/block/3' },
]
