import styled from 'styled-components'
import { Card } from '../../components/common/Card'

export const DashboardLogo = styled.img`
  position: fixed;
  z-index: 1000;
  left: 50%;
  top: 50%;
  width: 30%;
  max-width: 100vw;
  transform: translate(-50%, -50%);
  opacity: 0.02;
  pointer-events: none;
  user-select: none;
`

export const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 14px;
  margin-bottom: 18px;

  @media (max-width: 1280px) { grid-template-columns: repeat(3, 1fr); }
  @media (max-width: 840px) { grid-template-columns: repeat(2, 1fr); }
`

export const MetricCard = styled(Card)`
  padding: 17px;
  display: flex;
  gap: 12px;
  align-items: flex-start;

  span:not(.metric-icon) { color: var(--text-2); font-size: 11px; }
  strong { display: block; margin: 3px 0 2px; color: var(--primary-dark); font: 600 21px/1.25 'Poppins'; }
  p { color: var(--muted); font-size: 10.5px; }
`

export const DashGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 16px;
  align-items: start;

  td { font-size: 11.5px; height: 46px; color: var(--text); }

  @media (max-width: 1280px) { grid-template-columns: 1fr; }
`

export const DashSide = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

export const PendingList = styled.ul`
  li a { padding: 11px 18px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid #edf1f4; color: var(--text); font-size: 12px; }
  li:last-child a { border-bottom: 0; }
  li a:hover { background: #f8fbfd; }
  span { flex: 1; }
`

export const PendingCount = styled.b<{ $has: boolean }>`
  min-width: 28px;
  padding: 2px 8px;
  border-radius: 99px;
  background: ${({ $has }) => ($has ? '#fff4df' : 'var(--surface-2)')};
  color: ${({ $has }) => ($has ? '#a66a02' : 'var(--text-2)')};
  text-align: center;
  font-size: 11px;
`

export const BarList = styled.ul`
  padding: 12px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 9px;

  li { display: grid; grid-template-columns: 110px 1fr 24px; gap: 10px; align-items: center; font-size: 12px; }
  b { text-align: right; color: var(--primary-dark); }
  .progress { height: 8px; }
  .progress i { background: var(--secondary); }
`
