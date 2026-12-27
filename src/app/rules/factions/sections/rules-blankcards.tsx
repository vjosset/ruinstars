import PageBreak from '@/components/ui/PageBreak'

const PAGES = 2
const CARDS_PER_PAGE = 4
const WEAPON_LINES = 5
const SPECIALTY_LINES = 1
const SKILL_LINES = 5

function Field({ label, className }: { label: string, className: string }) {
  return (
    <div className={`${className} flex items-end border-b border-border text-muted`}>
      <h6>{label}</h6>
    </div>
  )
}

function WritingLines({ label, count }: { label: string, count: number }) {
  return (
    <>
      <div className="border-b border-border text-muted mt-2"><h6>{label}</h6></div>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex-1 border-b border-border" />
      ))}
    </>
  )
}

/** Same frame and stat boxes as UnitCard, with lines to write on */
function BlankUnitCard() {
  return (
    <div className="unitcard bg-card border border-border border-l-2 border-l-main rounded flex flex-col p-1 mx-1">
      <Field label="Name" className="flex-1" />
      <div className="flex-1 flex gap-2">
        <Field label="Unit Type" className="w-3/4" />
        <Field label="GP" className="w-1/4" />
      </div>

      <div className="flex gap-2 mt-2">
        {['ACT', 'ARM', 'HIT'].map(stat => (
          <div key={stat} className="statbox h-16">
            <span className="statbox-label">{stat}</span>
          </div>
        ))}
      </div>

      <div className="flex border-b border-border text-muted text-center mt-2">
        <h6 className="flex-1 text-left">Weapons</h6>
        <h6 className="w-12">ATT</h6>
        <h6 className="w-12">SKL</h6>
      </div>
      {Array.from({ length: WEAPON_LINES }, (_, i) => (
        <div key={i} className="flex-1 flex border-b border-border">
          <div className="flex-1" />
          <div className="w-12 border-l border-border" />
          <div className="w-12 border-l border-border" />
        </div>
      ))}

      <WritingLines label="Squad Specialty" count={SPECIALTY_LINES} />
      <WritingLines label="Skills" count={SKILL_LINES} />
    </div>
  )
}

/** Print-only pages of blank unit cards, for players who build their squad on paper */
export default function RulesBlankCards() {
  return (
    <div className="printonly" id="blankcards">
      {Array.from({ length: PAGES }, (_, page) => (
        <div key={page}>
          <PageBreak />
          {page === 0 && <h2 className="font-heading text-main">Blank Unit Cards</h2>}
          <div className="grid gap-4 grid-cols-2">
            {Array.from({ length: CARDS_PER_PAGE }, (_, i) => <BlankUnitCard key={i} />)}
          </div>
        </div>
      ))}
    </div>
  )
}
