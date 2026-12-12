import React, { useId } from 'react';

export interface PartitionLogoProps {
  size?: 'sm' | 'lg';
  className?: string;
}

interface ConstellationNode {
  id: string;
  cx: number;
  cy: number;
  r: number;
  delay: string;
}

interface ConstellationEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay: string;
  opacity: number;
}

const NODES: ConstellationNode[] = [
  { id: 'n1', cx: 21.5, cy: 41, r: 1.5, delay: '0s' },
  { id: 'n2', cx: 26.5, cy: 33.5, r: 1.85, delay: '0.85s' },
  { id: 'n3', cx: 31.5, cy: 37.5, r: 1.4, delay: '1.65s' },
  { id: 'n4', cx: 36, cy: 26.5, r: 2.2, delay: '0.4s' },
  { id: 'n5', cx: 41, cy: 30, r: 1.55, delay: '2.1s' },
  { id: 'n6', cx: 44.5, cy: 21.5, r: 1.75, delay: '1.25s' },
];

const EDGES: ConstellationEdge[] = [
  { id: 'e1', x1: 21.5, y1: 41, x2: 26.5, y2: 33.5, delay: '80ms', opacity: 0.72 },
  { id: 'e2', x1: 26.5, y1: 33.5, x2: 31.5, y2: 37.5, delay: '190ms', opacity: 0.65 },
  { id: 'e3', x1: 31.5, y1: 37.5, x2: 36, y2: 26.5, delay: '300ms', opacity: 0.78 },
  { id: 'e4', x1: 36, y1: 26.5, x2: 41, y2: 30, delay: '410ms', opacity: 0.68 },
  { id: 'e5', x1: 41, y1: 30, x2: 44.5, y2: 21.5, delay: '520ms', opacity: 0.75 },
  { id: 'e6', x1: 26.5, y1: 33.5, x2: 36, y2: 26.5, delay: '360ms', opacity: 0.35 },
];

export const PartitionLogo: React.FC<PartitionLogoProps> = ({
  size = 'sm',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isLarge = size === 'lg';
  const px = isLarge ? 88 : 28;
  const glowFilterId = `partition-star-glow-${uid}`;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 select-none ${className}`}
    >
      {isLarge && (
        <defs>
          <filter id={glowFilterId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="1.45" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}

      {/* Orchestra suite orbital geometry anchor (shared language with Maestro OS) */}
      <circle
        cx="32"
        cy="32"
        r="27.5"
        stroke="#8FB996"
        strokeOpacity={isLarge ? 0.24 : 0.18}
        strokeWidth="0.9"
        strokeDasharray="18 10 6 14"
      />
      {isLarge && (
        <ellipse
          cx="32"
          cy="32"
          rx="29"
          ry="13.5"
          transform="rotate(-24 32 32)"
          stroke="#8FB996"
          strokeOpacity="0.16"
          strokeWidth="0.85"
          strokeDasharray="10 14 26 16"
        />
      )}

      {/* Subtle tilted partition sheet silhouette */}
      <g transform="rotate(-4 32 32)">
        <path
          d="M17.5 14 H41.5 L48.5 21 V48.5 A2 2 0 0 1 46.5 50.5 H17.5 A2 2 0 0 1 15.5 48.5 V16 A2 2 0 0 1 17.5 14 Z"
          fill="#8FB996"
          fillOpacity={isLarge ? 0.06 : 0.05}
          stroke="#8FB996"
          strokeOpacity="0.82"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Editorial corner fold hairline */}
        <path
          d="M41.5 14 V19 A2 2 0 0 0 43.5 21 H48.5"
          stroke="#8FB996"
          strokeOpacity="0.55"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 3 fine staff / editorial lines */}
        <line
          x1="20"
          y1="26.5"
          x2="44"
          y2="26.5"
          stroke="#8FB996"
          strokeOpacity="0.55"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <line
          x1="20"
          y1="33.5"
          x2="44"
          y2="33.5"
          stroke="#8FB996"
          strokeOpacity="0.62"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
        <line
          x1="20"
          y1="40.5"
          x2="41.5"
          y2="40.5"
          stroke="#8FB996"
          strokeOpacity="0.55"
          strokeWidth="0.95"
          strokeLinecap="round"
        />

        {/* Constellation connecting segments */}
        <g>
          {EDGES.map((edge) => (
            <line
              key={edge.id}
              x1={edge.x1}
              y1={edge.y1}
              x2={edge.x2}
              y2={edge.y2}
              pathLength={1}
              stroke="#8FB996"
              strokeOpacity={edge.opacity}
              strokeWidth={isLarge ? 1.05 : 1.15}
              strokeLinecap="round"
              className={isLarge ? 'partition-constellation-line' : undefined}
              style={isLarge ? { animationDelay: edge.delay } : undefined}
            />
          ))}
        </g>

        {/* 6 Constellation star nodes */}
        <g filter={isLarge ? `url(#${glowFilterId})` : undefined}>
          {NODES.map((node) => (
            <circle
              key={node.id}
              cx={node.cx}
              cy={node.cy}
              r={node.r}
              fill="#E8F5EB"
              stroke="#8FB996"
              strokeOpacity="0.55"
              strokeWidth="0.45"
              className={isLarge ? 'partition-star-twinkle' : undefined}
              style={isLarge ? { animationDelay: node.delay } : undefined}
            />
          ))}
        </g>
      </g>
    </svg>
  );
};
