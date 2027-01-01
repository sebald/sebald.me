import type { Metadata } from 'next';

import { LAB_ENTRIES, labUrl } from '@/lib/lab';
import { openGraphDefaults, twitterDefaults } from '@/lib/og';
import { Card } from '@/ui/card';
import { Headline } from '@/ui/headline';
import { Article } from '@/ui/layout/article';
import { PageToolbar } from '@/ui/page-toolbar';
import { Text } from '@/ui/text';

export const revalidate = false;

const description =
  'Things that are more code than prose: games, demos and interactive examples.';

export const metadata: Metadata = {
  title: 'Lab',
  description,
  openGraph: {
    ...openGraphDefaults,
    title: 'Lab',
    description,
    type: 'website',
  },
  twitter: twitterDefaults,
};

const LabPage = () => (
  <>
    <PageToolbar />
    <Article aria-labelledby="lab-title">
      <Article.Header>
        <Article.Title id="lab-title" level="1">
          Lab
        </Article.Title>
        <Text variant="muted" className="mt-4 text-pretty">
          {description}
        </Text>
      </Article.Header>
      <Article.Content className="not-prose">
        {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Safari drops the list semantics of a list without markers */}
        <ul role="list" className="grid list-none gap-6 pl-0">
          {LAB_ENTRIES.map(entry => (
            <li key={entry.slug} className="pl-0">
              <Card href={labUrl(entry)} inset="snug">
                <div className="grid gap-2">
                  <Headline level="2" as="h2">
                    {entry.title}
                  </Headline>
                  <Text className="text-pretty">{entry.blurb}</Text>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Article.Content>
    </Article>
  </>
);

export default LabPage;
