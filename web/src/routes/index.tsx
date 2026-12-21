import type { Step } from '#/types/step';
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [steps, setSteps] = useState<Step[]>([]);
  
    useEffect(() => {
      const load = () =>
        fetch("/api/steps").then((r) => r.json()).then(setSteps).catch(() => {});
      load();
      const timer = setInterval(load, 2000);
      return () => clearInterval(timer);
    }, []);
  
    return (
      <main>
        <h1>My guide</h1>
        {steps.length === 0 && <p>No steps yet. Click something on another website.</p>}
        <ol>
          {steps.map((step, i) => (
            <li key={i}>
              Click “{step.text}”<br />
              <small>{step.url}</small>
            </li>
          ))}
        </ol>
      </main>
    );
}
