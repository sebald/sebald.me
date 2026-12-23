'use client';

import {
  DotsThreeVerticalIcon,
  LinkSimpleIcon,
} from '@phosphor-icons/react/ssr';
import type { Route } from 'next';
import NextLink from 'next/link';
import type { AriaAttributes, PropsWithChildren, Ref } from 'react';

import type { SimpleAnalyticsEventName } from '@/lib/analytics';
import { trackEvent } from '@/lib/analytics';
import { isPlainHref } from '@/ui/link';
import { Menu } from '@/ui/menu';
import { toast } from '@/ui/toast';

interface ActionMenuProps extends PropsWithChildren, AriaAttributes {
  label?: string;
  defaultOpen?: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
}

export const ActionMenu = ({
  children,
  label = 'Actions',
  defaultOpen,
  triggerRef,
  ...ariaProps
}: ActionMenuProps) => (
  <Menu.Root defaultOpen={defaultOpen}>
    <Menu.Trigger
      ref={triggerRef}
      variant="icon"
      aria-label={label}
      {...ariaProps}
    >
      <DotsThreeVerticalIcon weight="bold" aria-hidden />
    </Menu.Trigger>
    <Menu align="end">{children}</Menu>
  </Menu.Root>
);

interface ActionMenuItemProps extends PropsWithChildren, AriaAttributes {
  href?: string;
  onClick?: () => void;
  event?: SimpleAnalyticsEventName;
}

export const ActionMenuItem = ({
  children,
  href,
  onClick,
  event,
  ...ariaProps
}: ActionMenuItemProps) => {
  const handleClick = () => {
    if (event) trackEvent(event);
    onClick?.();
  };

  if (href) {
    // Not the site's `Link`: its focus ring would double the highlight
    const Anchor = isPlainHref(href) ? 'a' : NextLink;
    return (
      // Close on click, the menu would otherwise stay open after a
      // client-side navigation
      <Menu.LinkItem
        render={<Anchor href={href as Route} />}
        closeOnClick
        onClick={handleClick}
        {...ariaProps}
      >
        {children}
      </Menu.LinkItem>
    );
  }

  return (
    <Menu.Item onClick={handleClick} {...ariaProps}>
      {children}
    </Menu.Item>
  );
};

export const CopyLinkItem = () => {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.add({ title: 'Link copied' });
      trackEvent('Copy', { target: 'url' });
    } catch {
      toast.add({ title: 'Could not copy the link', type: 'error' });
    }
  };

  return (
    <ActionMenuItem onClick={copyLink}>
      <LinkSimpleIcon weight="bold" aria-hidden />
      Copy URL
    </ActionMenuItem>
  );
};
