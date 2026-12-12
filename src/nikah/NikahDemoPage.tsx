import { useState } from 'react';
import NikahTemplate from './NikahTemplate';
import { DemoPage } from '../DemoPage';
import { getTemplate } from '../templates';

const go = (url: string) => { window.location.href = url; };

// /nikah ("Test wedding"): the demo page, starting with the Cloud Nikah design.
// /nikah?show=1 is the sample invitation on its own, shown inside the demo's phone.
export default function NikahDemoPage() {
  const [template, setTemplate] = useState(() => getTemplate('cloud-nikah'));
  if (new URLSearchParams(window.location.search).has('show')) return <NikahTemplate />;
  return <DemoPage template={template} eventType="wedding" onPick={setTemplate} onCreate={() => go(`/?create=${template.id}`)} onClose={() => go('/')} />;
}
