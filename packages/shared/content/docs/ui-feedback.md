---
title: Progress, skeleton, avatar and separator
section: Components
order: 29
description: Small display components for progress, loading placeholders, avatars and dividers.
---

# Progress, skeleton, avatar and separator

## Progress

`uiProgress` takes `value`, `min` and `max`. Put `uiProgressTrack` and `uiProgressIndicator` inside it.

```html live
<div uiProgress [value]="65" aria-label="Upload progress" class="max-w-sm">
  <div uiProgressTrack>
    <div uiProgressIndicator></div>
  </div>
</div>
```

## Skeleton

`uiSkeleton` is a placeholder block. Size it with classes.

```html live
<div class="flex items-center gap-3">
  <div uiSkeleton class="size-12 rounded-full"></div>
  <div class="flex flex-col gap-2">
    <div uiSkeleton class="h-4 w-48"></div>
    <div uiSkeleton class="h-4 w-32"></div>
  </div>
</div>
```

## Avatar

`uiAvatar` shows a `uiAvatarImage` when it loads and a `uiAvatarFallback` otherwise.

```html live
<div uiAvatar>
  <span uiAvatarFallback>DL</span>
</div>
```

## Separator

`uiSeparator` takes `orientation` and `decorative`.

```html live
<div class="flex max-w-xs flex-col gap-3">
  <p class="text-sm">Above</p>
  <div uiSeparator></div>
  <p class="text-sm">Below</p>
</div>
```
