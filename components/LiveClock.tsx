'use client';
import { useEffect, useState } from 'react';

const fmt = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date());

export default function LiveClock({ initial }: { initial: string }) {
  const [t, setT] = useState(initial);
  useEffect(() => {
    setT(fmt());
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return <div className="clock" suppressHydrationWarning>{t}</div>;
}
