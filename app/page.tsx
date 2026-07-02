'use client';

import dynamic from 'next/dynamic';

const DebateRoom = dynamic(() => import('@/components/DebateRoom'), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="h-[100dvh] w-full overflow-hidden bg-[#FDFCF8]">
      <DebateRoom />
    </main>
  );
}
