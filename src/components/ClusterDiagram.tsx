import { motion } from 'motion/react';

const nodes = [
  { id: 'boss', label: 'Boss', sub: 'MacBook', x: 200, y: 30, color: '#64748b' },
  { id: 'leader', label: 'Leader', sub: 'Gateway', x: 200, y: 130, color: '#06b6d4' },
  { id: 'academic', label: 'Academic', sub: 'Research', x: 80, y: 250, color: '#8b5cf6' },
  { id: 'experiment', label: 'Experiment', sub: 'Simulation', x: 320, y: 250, color: '#10b981' },
];

const connections = [
  { from: 'boss', to: 'leader', label: 'Telegram' },
  { from: 'leader', to: 'academic', label: 'WebSocket' },
  { from: 'leader', to: 'experiment', label: 'WebSocket' },
  { from: 'academic', to: 'experiment', label: 'Tailscale', dashed: true },
];

function getNode(id: string) {
  return nodes.find(n => n.id === id)!;
}

export default function ClusterDiagram() {
  return (
    <div className="relative w-full max-w-[420px] mx-auto">
      <svg viewBox="0 0 400 310" className="w-full" style={{ fontFamily: 'inherit' }}>
        {/* Connection lines */}
        {connections.map((conn, i) => {
          const from = getNode(conn.from);
          const to = getNode(conn.to);
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          return (
            <g key={i}>
              <motion.line
                x1={from.x}
                y1={from.y + 25}
                x2={to.x}
                y2={to.y - 5}
                stroke={from.color}
                strokeWidth="1.5"
                strokeDasharray={conn.dashed ? '6 4' : 'none'}
                strokeOpacity="0.4"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.15 }}
              />
              {/* Animated pulse along line */}
              <motion.circle
                r="3"
                fill={from.color}
                initial={{ cx: from.x, cy: from.y + 25, opacity: 0 }}
                animate={{
                  cx: [from.x, to.x],
                  cy: [from.y + 25, to.y - 5],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.5,
                  ease: 'linear',
                }}
              />
              <text
                x={midX}
                y={midY - 6}
                textAnchor="middle"
                fill="#64748b"
                fontSize="8"
                fontWeight="500"
                letterSpacing="1"
              >
                {conn.label}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node, i) => (
          <motion.g
            key={node.id}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
          >
            {/* Glow */}
            <circle cx={node.x} cy={node.y} r="28" fill={node.color} opacity="0.08" />
            {/* Outer ring */}
            <circle cx={node.x} cy={node.y} r="22" fill="white" stroke={node.color} strokeWidth="2" />
            {/* Inner dot */}
            <circle cx={node.x} cy={node.y} r="4" fill={node.color} />
            {/* Label */}
            <text
              x={node.x}
              y={node.y + 36}
              textAnchor="middle"
              fill="#0f172a"
              fontSize="11"
              fontWeight="700"
            >
              {node.label}
            </text>
            <text
              x={node.x}
              y={node.y + 48}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="8"
              fontWeight="500"
              letterSpacing="1"
            >
              {node.sub}
            </text>
          </motion.g>
        ))}

        {/* Paperclip governance overlay */}
        <motion.rect
          x="120"
          y="100"
          width="160"
          height="180"
          rx="16"
          fill="none"
          stroke="#06b6d4"
          strokeWidth="1"
          strokeDasharray="8 4"
          strokeOpacity="0.2"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
        />
        <text x="200" y="296" textAnchor="middle" fill="#06b6d4" fontSize="7" fontWeight="600" letterSpacing="2" opacity="0.5">
          PAPERCLIP GOVERNANCE
        </text>
      </svg>
    </div>
  );
}
