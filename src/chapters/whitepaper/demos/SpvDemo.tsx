import { StepForward } from 'lucide-react'
import { useState } from 'react'
import { Button, OriginTag, Panel } from '@/components/ui'
import { hashPair, merkleProof, merkleRoot, type ProofStep } from '@/simulation/blockchain/merkle'
import { cn } from '@/utils/cn'
import { formatInt } from '@/utils/format'
import { sha256dHex } from '@/utils/sha256'
import { BLOCK_TXIDS, BLOCK_TXS, HASH_BYTES, HEADER_BYTES, TX_BYTES, YOUR_TX } from './demoBlock'
import type { SectionDemoProps } from './registry'
import { Hash, Note, Readout, Step, Verdict } from './parts'

const OUR_HEIGHT = 201
const ROOT = merkleRoot(BLOCK_TXIDS)
const PROOF = merkleProof(BLOCK_TXIDS, YOUR_TX)

interface Header {
  height: number
  prev: string
  root: string
  hash: string
}
const HEADERS: Header[] = (() => {
  const out: Header[] = []
  let prev = sha256dHex('genesis-demo:header:199')
  for (let h = 200; h <= 203; h++) {
    const root = h === OUR_HEIGHT ? ROOT : sha256dHex(`genesis-demo:root:${h}`)
    const hash = sha256dHex(`${prev}|${root}|${h}`)
    out.push({ height: h, prev, root, hash })
    prev = hash
  }
  return out
})()
const OURS = HEADERS.find((h) => h.height === OUR_HEIGHT)!
const CONFIRMATIONS = HEADERS[HEADERS.length - 1].height - OUR_HEIGHT + 1

const FAKE_TX = 'Mallory → jou 5 BTC'
const FAKE_TXID = sha256dHex(`genesis-demo:tx:${FAKE_TX}`)

/** Loopt een merkle-bewijs stap voor stap door. */
function ProofWalker({
  claim,
  txid,
  proof,
  onDone,
}: {
  claim: string
  txid: string
  proof: ProofStep[]
  onDone: (ok: boolean) => void
}) {
  const [k, setK] = useState(0)
  const hashes = [txid]
  for (const step of proof) {
    const h = hashes[hashes.length - 1]
    hashes.push(step.right ? hashPair(h, step.hash) : hashPair(step.hash, h))
  }
  const finished = k === proof.length
  const ok = hashes[proof.length] === OURS.root

  const next = () => {
    const n = k + 1
    setK(n)
    if (n === proof.length) onDone(hashes[proof.length] === OURS.root)
  }

  return (
    <div className="border border-line p-3">
      <div className="text-[13.5px] text-fg">{claim}</div>
      <ol className="mt-3 space-y-1.5 font-mono text-[11.5px]">
        <li className="flex flex-wrap items-baseline gap-x-2">
          <span className="w-14 shrink-0 text-fg-3">txid</span>
          <Hash value={txid} zeros={false} />
        </li>
        {proof.slice(0, k).map((step, i) => (
          <li key={i} className="flex flex-wrap items-baseline gap-x-2">
            <span className="w-14 shrink-0 text-fg-3">stap {i + 1}</span>
            <span className="text-fg-3">{step.right ? 'h ‖ bewijs' : 'bewijs ‖ h'} →</span>
            <Hash value={hashes[i + 1]} zeros={false} tone={i + 1 === proof.length && !ok ? 'fault' : undefined} />
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {!finished && (
          <Button variant="ghost" onClick={next} icon={<StepForward size={13} />}>
            Hash stap {k + 1} van {proof.length}
          </Button>
        )}
      </div>
      {finished && (
        <Verdict ok={ok} className="mt-3">
          {ok
            ? `Uitkomst = merkle root van blok #${OUR_HEIGHT}. De transactie zit in dat blok, met ${CONFIRMATIONS} bevestigingen.`
            : `Uitkomst ≠ merkle root van blok #${OUR_HEIGHT}. Deze transactie zit niet in het blok. Geweigerd.`}
        </Verdict>
      )}
    </div>
  )
}

const SIZES = [8, 100, 1_000, 4_000, 100_000, 1_000_000]

/** §8 Simplified Payment Verification: headers + merkle-bewijs. */
export function SpvDemo({ onComplete, completed }: SectionDemoProps) {
  const [real, setReal] = useState<boolean | null>(null)
  const [fake, setFake] = useState<boolean | null>(null)
  const [sizeIdx, setSizeIdx] = useState(3)

  const report = (which: 'real' | 'fake', ok: boolean) => {
    const r = which === 'real' ? ok : real
    const f = which === 'fake' ? ok : fake
    if (which === 'real') setReal(ok)
    else setFake(ok)
    if (!completed && r === true && f === false) onComplete()
  }

  const n = SIZES[sizeIdx]
  const proofLen = Math.ceil(Math.log2(n))

  return (
    <div className="space-y-4">
      <Panel code="DEMO.08" title="Lichte wallet" active={!completed} aside={<OriginTag origin="simulated" />}>
        <div className="space-y-6">
          <Step n={1} title="Je hebt alleen headers" done={real !== null}>
            <Note>
              Je wallet bewaart alleen de block headers ({HEADER_BYTES} bytes per stuk), niet de transacties. Elke header verwijst naar de
              vorige en bevat de merkle root van zijn blok.
            </Note>
            <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {HEADERS.map((h) => (
                <li key={h.height} className={cn('min-w-0 border p-2 font-mono text-[11px]', h.height === OUR_HEIGHT ? 'border-btc/60' : 'border-line')}>
                  <div className={cn('uppercase tracking-[0.12em]', h.height === OUR_HEIGHT ? 'text-btc' : 'text-fg-3')}>Header #{h.height}</div>
                  <div className="mt-1 flex gap-1.5 text-fg-3">
                    root <Hash value={h.root} zeros={false} />
                  </div>
                </li>
              ))}
            </ol>
          </Step>

          <Step n={2} title="Bob zegt: je betaling zit in blok #201" done={real === true}>
            <Note>
              Bob stuurt je transactie <b className="text-fg">“{BLOCK_TXS[YOUR_TX]}”</b> en een merkle-bewijs van {PROOF.length} hashes. Hash ze
              zelf, één voor één.
            </Note>
            <div className="mt-3">
              <ProofWalker claim={`Bewijs voor “${BLOCK_TXS[YOUR_TX]}”`} txid={BLOCK_TXIDS[YOUR_TX]} proof={PROOF} onDone={(ok) => report('real', ok)} />
            </div>
          </Step>

          {real && (
            <Step n={3} title="Mallory probeert het ook" done={fake === false}>
              <Note>
                Mallory beweert dat <b className="text-fg">“{FAKE_TX}”</b> ook in blok #201 zit. Ze stuurt hetzelfde bewijs mee. Controleer
                het.
              </Note>
              <div className="mt-3">
                <ProofWalker claim={`Bewijs voor “${FAKE_TX}”`} txid={FAKE_TXID} proof={PROOF} onDone={(ok) => report('fake', ok)} />
              </div>
              {fake === false && (
                <Note className="mt-3">
                  Om een vals bewijs te laten kloppen zou Mallory de merkle root moeten veranderen, dus de header, dus de proof-of-work van dit
                  blok en alle blokken erna opnieuw doen.
                </Note>
              )}
            </Step>
          )}
        </div>
      </Panel>

      <Panel code="SIZE" title="Hoe groot is een bewijs?" aside={<OriginTag origin="protocol" />}>
        <label className="block">
          <div className="flex justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-3">
            <span>Transacties in het blok</span>
            <span className="text-fg">{formatInt(n)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={SIZES.length - 1}
            value={sizeIdx}
            onChange={(e) => setSizeIdx(Number(e.target.value))}
            aria-label="Transacties in het blok"
            aria-valuetext={formatInt(n)}
            className="mt-2 w-full accent-btc"
          />
        </label>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <Readout label="Bewijs" value={`${proofLen} hashes`} />
          <Readout label="Bewijs in bytes" value={formatInt(proofLen * HASH_BYTES)} />
          <Readout label="Hele blok (±)" value={`${formatInt(n * TX_BYTES)} B`} />
        </div>
        <Note className="mt-3">
          Een miljoen keer meer transacties kost maar ongeveer twintig hashes meer bewijs. Kanttekening: een lichte wallet controleert niet
          zelf of transacties geldig zijn. Hij vertrouwt erop dat de keten met het meeste werk eerlijk is.
        </Note>
      </Panel>
    </div>
  )
}
