<!-- AUTO-GENERATED FILE, DO NOT EDIT -->
## @atlaskit/avatar Package
### Avatar component
A component for displaying user avatars with support for images, initials, and status indicators. An avatar is a visual representation of a user or entity. It can display user images, initials, presence indicators, and status indicators. Avatars help users quickly identify people and entities in your application. They provide visual context and make interfaces more personal and engaging.
- **Keywords:** avatar, user, profile, image, presence, status, representation
- **Categories:** images, data-display
- **Status:** general-availability
#### Example
```tsx
import Avatar from '@atlaskit/avatar';
export default [
	<Avatar src="https://example.com/avatar.jpg" name="John Doe" />,
	<Avatar name="Jane Smith" size="large" status="locked" />,
	<Avatar name="Bob Wilson" size="small" presence="online" status="approved" />,
];
```

## @atlaskit/badge Package
### Badge component
A badge is a visual indicator for numeric values such as tallies and scores, providing quick visual feedback.
- **Keywords:** badge, indicator, numeric, tally, score, count, status
- **Categories:** status-indicators
- **Status:** general-availability
#### Example
```tsx
import Badge from '@atlaskit/badge';
export default [
	<Badge appearance="primary">5</Badge>,
	<Badge appearance="important" max={99}>
		150
	</Badge>,
];
```

## @atlaskit/button Package
### Button component
A versatile button component with multiple appearances and states for triggering actions. A button triggers an event or action. They let users know what will happen next. Note the root entrypoint of `@atlaskit/button` is deprecated and being replaced with `@atlaskit/button/new`.
- **Keywords:** button, action, click, submit, form, interactive, cta
- **Categories:** form, interaction
- **Status:** general-availability
#### Examples
```tsx
import Button from '@atlaskit/button/new';
export default function ButtonDisabledExample() {
	return (
		<Button appearance="primary" isDisabled>
			Disabled button
		</Button>
	);
}
```
```tsx
import Button from '@atlaskit/button/new';
export default function ButtonDangerExample() {
	return <Button appearance="danger">Danger button</Button>;
}
```
```tsx
import Button from '@atlaskit/button/new';
import StarIcon from '@atlaskit/icon/core/star-starred';
export default function ButtonIconAfterExample() {
	return (
		<Button iconAfter={StarIcon} appearance="primary">
			Icon after
		</Button>
	);
}
```

### IconButton component
A button that displays only an icon with an optional tooltip. Perfect for toolbar actions, compact interfaces, and when space is limited.
- **Keywords:** button, icon, action, click, interactive, toolbar
- **Categories:** form, interaction
- **Status:** general-availability
#### Example
```tsx
import { IconButton } from '@atlaskit/button/new';
import AddIcon from '@atlaskit/icon/core/add';
import DeleteIcon from '@atlaskit/icon/core/delete';
import InfoIcon from '@atlaskit/icon/core/status-information';
export default [
	<IconButton icon={AddIcon} label="Add new item" appearance="primary" />,
	<IconButton icon={InfoIcon} label="Show information" appearance="subtle" spacing="compact" />,
	<IconButton icon={DeleteIcon} label="Delete permanently" appearance="discovery" shape="circle" />,
];
```

### ButtonGroup component
A component for grouping related buttons together with consistent spacing and alignment.
- **Keywords:** button, group, container, layout, spacing
- **Categories:** form, layout, interaction
- **Status:** general-availability
#### Example
```tsx
import { ButtonGroup } from '@atlaskit/button';
import Button from '@atlaskit/button/new';
export default [
	<ButtonGroup titleId="heading-options">
		<Button appearance="primary">Save</Button>
		<Button appearance="danger">Delete</Button>
		<Button appearance="subtle">Cancel</Button>
	</ButtonGroup>,
];
```

## @atlaskit/heading Package
### Heading component
A component for creating accessible, consistently styled headings with proper hierarchy. Headings are sized to contrast with content, increase visual hierarchy, and help readers easily understand the structure of content.
- **Keywords:** heading, title, header, typography, text, h1, h2, h3, h4, h5, h6
- **Categories:** primitive, data-display
- **Status:** general-availability
#### Example
```tsx
import Heading from '@atlaskit/heading';
export default [
	<Heading size="xxlarge">Page Title</Heading>,
	<Heading size="large" color="color.text.inverse">
		Inverted section title
	</Heading>,
];
```

### HeadingContextProvider component
A context provider that allows you to configure the default HTML heading level for all headings within its subtree. Useful for maintaining proper heading hierarchy in complex layouts.
- **Keywords:** heading, context, provider, hierarchy, accessibility
- **Categories:** primitive, data-display
- **Status:** general-availability
#### Example
```tsx
import Heading, { HeadingContextProvider } from '@atlaskit/heading';
export default [
	<HeadingContextProvider>
		<Heading size="xxlarge">h1</Heading>
		<Heading size="medium">h2</Heading>
		<Heading size="large">h3</Heading>
	</HeadingContextProvider>,
];
```

## @atlaskit/icon Package
### Icon component
An icon is a symbol representing a command, device, directory, or common action.
- **Keywords:** icon, symbol, command, device, directory, action, visual
- **Categories:** images-and-icons
- **Status:** general-availability
#### Example
```tsx
import AddIcon from '@atlaskit/icon/core/add';
import DeleteIcon from '@atlaskit/icon/core/delete';
import StarIcon from '@atlaskit/icon/core/star-starred';
import { token } from '@atlaskit/tokens';
export default [
	<AddIcon label="Add" />,
	<StarIcon label="Star" color="currentColor" />,
	<DeleteIcon label="Delete" color={token('color.icon.danger')} />,
];
```

### IconTile component
A tile component that displays an icon with customizable background, shape, and appearance.
- **Keywords:** icon, tile, container, background, shape, appearance
- **Categories:** images-and-icons
- **Status:** release-candidate
#### Example
```tsx
import { IconTile } from '@atlaskit/icon';
import AddIcon from '@atlaskit/icon/core/add';
export default [
	<IconTile icon={AddIcon} label="Add" appearance="redBold" />,
	<IconTile icon={AddIcon} label="Add" shape="circle" appearance="blue" />,
];
```

## @atlaskit/lozenge Package
### Lozenge component
A lozenge is a small visual indicator used to show status, category, or other short text labels.
- **Keywords:** lozenge, badge, label, status, indicator, pill
- **Categories:** status-indicators
- **Status:** general-availability
#### Example
```tsx
import Lozenge from '@atlaskit/lozenge';
export default [
	<Lozenge appearance="success">Done</Lozenge>,
	<Lozenge appearance="inprogress" isBold>
		In Progress
	</Lozenge>,
];
```

## @atlaskit/tokens Package
### token function
Design tokens provide consistent, semantic values for colors, spacing, typography, and other design properties across the Atlassian Design System. Use tokens instead of hardcoded values to ensure consistency and proper theming.
- **Keywords:** token, design, system, color, spacing, typography, radius, theme, css, style, variable
- **Categories:** tokens
- **Status:** general-availability
#### Example
```tsx
import { token } from '@atlaskit/tokens';
export default () => (
	<div
		style={{
			backgroundColor: token('elevation.surface'),
			border: `${token('border.width')} solid ${token('color.border.brand')}`,
			color: token('color.text'),
			font: token('font.body'),
			padding: token('space.100'),
			margin: token('space.050'),
		}}
	/>
);
```

## @atlaskit/tooltip Package
### Tooltip component
A tooltip is a floating, non-actionable label used to explain a user interface element or feature.
- **Keywords:** tooltip, hint, help, floating, label, explanation
- **Categories:** overlays-and-layering
- **Status:** general-availability
#### Example
```tsx
import Button from '@atlaskit/button/new';
import Tooltip from '@atlaskit/tooltip';
export default function DefaultTooltipExample() {
	return (
		<Tooltip content="This is a tooltip" testId="default-tooltip">
			{(tooltipProps) => <Button {...tooltipProps}>Hover over me</Button>}
		</Tooltip>
	);
}
```
