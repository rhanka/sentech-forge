<script lang="ts">
  import { Badge, Icon, Inline } from '@sentropic/design-system-svelte';
  import { toDsIconName } from '@/lib/icons';

  /** Content icon name (PascalCase lucide name or DS kebab name). */
  export let name: string | undefined = undefined;
</script>

<!-- Inline keeps the square chip at its intrinsic size inside stretching stacks. -->
<Inline>
  <Badge tone="brand" shape="square" size="lg">
    <Icon name={toDsIconName(name)} size={24} />
  </Badge>
</Inline>
