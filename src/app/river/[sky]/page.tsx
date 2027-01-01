import { notFound } from 'next/navigation';

import { HomePage } from '@/app/_river/home';
import { skyNames } from '@/app/_river/light';
import type { Light } from '@/app/_river/scene';

export const dynamicParams = false;
export function generateStaticParams() {
  return skyNames.slice(1).map(sky => ({ sky }));
}

export default async function Page({ params }: PageProps<'/river/[sky]'>) {
  const { sky } = await params;
  const period = skyNames.findIndex(name => name === sky);
  if (period < 1) notFound();
  return <HomePage period={period as Light} />;
}
