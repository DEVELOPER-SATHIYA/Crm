import styled, { css } from 'styled-components'
import { Card } from '../../components/common/Card'

export const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`

export const TopNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -8px 0 -4px;

  & > .button svg { transform: rotate(180deg); }
`

export const Pager = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-2);
  font-size: 12px;

  .icon-button:disabled { opacity: .35; cursor: default; }
  .icon-button.flip svg { transform: rotate(180deg); }
`

/* ---------- Hero: name, tags, contact, onboarding stepper ---------- */

export const Hero = styled(Card)`
  padding: 22px 24px;
`

export const Contact = styled.dl`
  display: flex;
  gap: 26px;
  padding: 0 22px;
  border-left: 1px solid var(--border);
  border-right: 1px solid var(--border);

  dt { color: var(--muted); font-size: 10px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; }
  dd { margin-top: 3px; color: var(--text); font-size: 13px; font-weight: 600; white-space: nowrap; }
  dd.phone-cell { display: flex; align-items: center; gap: 8px; margin-top: 0; }
  dd.phone-cell > button { width: 26px; height: 26px; }

  @media (max-width: 1280px) {
    order: 3;
    width: 100%;
    padding: 12px 0 0;
    border: 0;
    border-top: 1px solid var(--border);
  }
`

export const HeroHead = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;

  @media (max-width: 1280px) { flex-wrap: wrap; }
`

export const ClientAvatar = styled.div`
  width: 58px;
  height: 58px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  color: white;
  font: 600 20px 'Poppins';
`

export const Identity = styled.div`
  flex: 1;
  min-width: 0;

  h1 { color: var(--primary-dark); font: 600 25px/1.25 'Poppins'; }
`

export const ClientTags = styled.p`
  margin-top: 7px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  span { padding: 3px 10px; border-radius: 99px; background: var(--surface-2); color: var(--primary); font-size: 11px; font-weight: 600; }
  span.yes { background: #e8f7f1; color: #138158; }
`

export const OnboardingBlock = styled.div`
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid #edf1f5;
`

export const OnboardingHead = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;

  strong { color: var(--primary-dark); font-size: 13px; }
`

export const Stepper = styled.ol`
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));

  @media (max-width: 1020px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    row-gap: 16px;
  }
`

export const StepDot = styled.span`
  position: relative;
  z-index: 1;
  width: 24px;
  height: 24px;
  margin: 0 auto 7px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #fff4df;
  color: var(--warning);
  box-shadow: 0 0 0 4px white;
`

export const Step = styled.li<{ $done: boolean }>`
  position: relative;
  padding-right: 6px;
  text-align: center;

  &::before { content: ''; position: absolute; top: 11px; left: -50%; z-index: 0; width: 100%; height: 2px; background: ${({ $done }) => ($done ? '#9fd9bf' : 'var(--border)')}; }
  &:first-child::before { display: none; }
  @media (max-width: 1020px) { &:nth-child(5)::before { display: none; } }

  small { display: block; color: var(--text-2); font-size: 11px; }
  strong { display: block; margin-top: 1px; color: ${({ $done }) => ($done ? 'var(--text)' : 'var(--warning)')}; font-size: 12px; white-space: nowrap; }

  ${({ $done }) => $done && css`
    ${StepDot} { background: #dff4ea; color: var(--success); }
  `}
`

/* ---------- KPIs, attention list, module chips ---------- */

export const Kpis = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;

  @media (max-width: 1280px) { grid-template-columns: repeat(3, 1fr); }
  @media (max-width: 840px) { grid-template-columns: 1fr 1fr; }
`

export const Kpi = styled(Card)<{ $warn?: boolean }>`
  padding: 14px 16px;

  span { display: block; color: var(--text-2); font-size: 11px; }
  strong { display: block; margin: 4px 0 2px; color: var(--primary-dark); font: 600 18px/1.3 'Poppins'; }
  small { color: var(--muted); font-size: 10.5px; }

  ${({ $warn }) => $warn && css`
    && { border-color: #f4d08a; background: #fffaf0; }
    small { color: #a66a02; font-weight: 600; }
  `}
`

export const Attention = styled(Card)`
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  gap: 14px;

  && { border-color: #f4d08a; background: #fffcf5; }

  & > strong { display: flex; align-items: center; gap: 6px; padding-top: 5px; color: #8a5800; font-size: 12px; white-space: nowrap; }
  ul { display: flex; flex-wrap: wrap; gap: 6px; }
`

export const Chip = styled.button`
  padding: 5px 10px;
  border: 1px solid #f0d9a8;
  border-radius: 99px;
  background: white;
  color: #7a4f00;
  font-size: 11.5px;
  cursor: pointer;

  &:hover { background: #fff4df; }
`

export const ModuleGroups = styled(Card)`
  padding: 14px 16px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 1280px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  @media (max-width: 840px) { grid-template-columns: 1fr 1fr; }
`

export const Group = styled.div`
  small { display: block; margin-bottom: 7px; color: var(--muted); font-size: 10px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; }
  & > div { display: flex; flex-wrap: wrap; gap: 6px; }
`

export const ChipTab = styled.button<{ $active: boolean; $empty: boolean }>`
  padding: 6px 10px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: white;
  color: ${({ $empty }) => ($empty ? 'var(--muted)' : 'var(--text)')};
  font-size: 12px;
  font-weight: ${({ $empty }) => ($empty ? 500 : 600)};
  cursor: pointer;

  &:hover { border-color: var(--secondary); }

  b { min-width: 20px; padding: 0 6px; border-radius: 99px; background: var(--surface-2); color: var(--text-2); font-size: 10.5px; text-align: center; }

  ${({ $active }) => $active && css`
    &, &:hover { border-color: var(--primary); background: var(--primary); color: white; }
    b { background: var(--gold); color: var(--primary-dark); }
  `}
`

export const SectionTitle = styled.h2`
  margin: 4px 0 -6px;
  color: var(--primary-dark);
  font: 600 16px 'Poppins';

  span { color: var(--muted); font: 500 12px 'Inter'; }
`
