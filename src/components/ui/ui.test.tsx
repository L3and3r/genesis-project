import { render, screen } from '@testing-library/react'
import { OriginTag } from './OriginTag'
import { StatReadout } from './StatReadout'

describe('OriginTag', () => {
  it('labelt simulatiedata expliciet als fictief', () => {
    render(<OriginTag origin="simulated" />)
    expect(screen.getByLabelText('Simulatie — fictief')).toHaveTextContent('SIM')
  })
  it('labelt historische data', () => {
    render(<OriginTag origin="historical" />)
    expect(screen.getByLabelText('Historisch gegeven')).toHaveTextContent('HIST')
  })
})

describe('StatReadout', () => {
  it('toont waarde altijd samen met herkomst', () => {
    render(<StatReadout label="Block reward" value="50" unit="BTC" origin="protocol" />)
    expect(screen.getByText('50')).toBeInTheDocument()
    expect(screen.getByLabelText('Protocolregel')).toBeInTheDocument()
  })
})
