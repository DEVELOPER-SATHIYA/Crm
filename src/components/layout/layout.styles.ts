import styled from 'styled-components'

/** Green / red dot in the sidebar showing whether local demo storage is available. */
export const ServerDot = styled.span<{ $online: boolean }>`
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: ${({ $online }) => ($online ? '#3ccf8e' : 'var(--danger)')};
  box-shadow: 0 0 0 3px ${({ $online }) => ($online ? 'rgba(60,207,142,.2)' : 'rgba(220,82,82,.25)')};
`
