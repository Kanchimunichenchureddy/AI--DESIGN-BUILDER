import { ComponentConfig } from './types';
export type { ComponentConfig } from './types';

// Enhanced Component Library with Charts, Mobile Components, and Advanced UI Elements

// Layout Components
export const containerComponent: ComponentConfig = {
  id: 'container',
  type: 'Container',
  name: 'Container',
  icon: '📦',
  category: 'layout',
  properties: [
    { name: 'className', type: 'text', label: 'CSS Classes', defaultValue: '' },
    { name: 'padding', type: 'select', label: 'Padding', defaultValue: 'p-4', options: ['p-0', 'p-2', 'p-4', 'p-6', 'p-8'] },
    { name: 'margin', type: 'select', label: 'Margin', defaultValue: 'm-0', options: ['m-0', 'm-2', 'm-4', 'm-6', 'm-8'] },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#ffffff' },
    { name: 'borderRadius', type: 'select', label: 'Border Radius', defaultValue: 'rounded-none', options: ['rounded-none', 'rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl'] },
    { name: 'borderWidth', type: 'select', label: 'Border Width', defaultValue: '2', options: ['0', '1', '2', '4', '8'] },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#e5e7eb' },
    { name: 'boxShadow', type: 'select', label: 'Shadow', defaultValue: 'none', options: ['none', '0 1px 2px 0 rgba(0, 0, 0, 0.05)', '0 1px 3px 0 rgba(0, 0, 0, 0.1)', '0 4px 6px -1px rgba(0, 0, 0, 0.1)', '0 10px 15px -3px rgba(0, 0, 0, 0.1)'] },
    { name: 'opacity', type: 'number', label: 'Opacity (%)', defaultValue: 100 },
    { name: 'zIndex', type: 'number', label: 'Z-Index', defaultValue: 0 }
  ],
  defaultProps: {
    className: 'border border-gray-200',
    padding: 'p-4',
    margin: 'm-0',
    backgroundColor: '#ffffff',
    borderRadius: 'rounded-md',
    borderWidth: '2',
    borderColor: '#e5e7eb',
    boxShadow: 'none',
    opacity: 100,
    zIndex: 0
  }
};

export const gridComponent: ComponentConfig = {
  id: 'grid',
  type: 'Grid',
  name: 'Grid Layout',
  icon: '⚏',
  category: 'layout',
  properties: [
    { name: 'columns', type: 'select', label: 'Columns', defaultValue: '2', options: ['1', '2', '3', '4', '6', '12'] },
    { name: 'gap', type: 'select', label: 'Gap', defaultValue: 'gap-4', options: ['gap-1', 'gap-2', 'gap-4', 'gap-6', 'gap-8'] },
    { name: 'className', type: 'text', label: 'CSS Classes', defaultValue: '' }
  ],
  defaultProps: {
    columns: '2',
    gap: 'gap-4',
    className: ''
  }
};

export const flexComponent: ComponentConfig = {
  id: 'flex',
  type: 'Flex',
  name: 'Flex Layout',
  icon: '↔️',
  category: 'layout',
  properties: [
    { name: 'direction', type: 'select', label: 'Direction', defaultValue: 'row', options: ['row', 'column'] },
    { name: 'justify', type: 'select', label: 'Justify', defaultValue: 'start', options: ['start', 'center', 'end', 'between', 'around', 'evenly'] },
    { name: 'align', type: 'select', label: 'Align', defaultValue: 'start', options: ['start', 'center', 'end', 'stretch'] },
    { name: 'gap', type: 'select', label: 'Gap', defaultValue: 'gap-4', options: ['gap-1', 'gap-2', 'gap-4', 'gap-6', 'gap-8'] },
    { name: 'wrap', type: 'boolean', label: 'Wrap', defaultValue: false }
  ],
  defaultProps: {
    direction: 'row',
    justify: 'start',
    align: 'start',
    gap: 'gap-4',
    wrap: false
  }
};

// Form Components
export const buttonComponent: ComponentConfig = {
  id: 'button',
  type: 'Button',
  name: 'Button',
  icon: '🔘',
  category: 'form',
  properties: [
    { name: 'text', type: 'text', label: 'Button Text', defaultValue: 'Click me' },
    { name: 'variant', type: 'select', label: 'Style', defaultValue: 'primary', options: ['primary', 'secondary', 'outline', 'ghost', 'danger'] },
    { name: 'size', type: 'select', label: 'Size', defaultValue: 'md', options: ['sm', 'md', 'lg', 'xl'] },
    { name: 'disabled', type: 'boolean', label: 'Disabled', defaultValue: false },
    { name: 'fullWidth', type: 'boolean', label: 'Full Width', defaultValue: false },
    { name: 'onClick', type: 'text', label: 'Click Handler', defaultValue: '' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '' },
    { name: 'borderWidth', type: 'select', label: 'Border Width', defaultValue: '1', options: ['0', '1', '2', '4', '8'] },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '' },
    { name: 'boxShadow', type: 'select', label: 'Shadow', defaultValue: 'none', options: ['none', '0 1px 2px 0 rgba(0, 0, 0, 0.05)', '0 1px 3px 0 rgba(0, 0, 0, 0.1)', '0 4px 6px -1px rgba(0, 0, 0, 0.1)', '0 10px 15px -3px rgba(0, 0, 0, 0.1)'] },
    { name: 'opacity', type: 'number', label: 'Opacity (%)', defaultValue: 100 },
    { name: 'zIndex', type: 'number', label: 'Z-Index', defaultValue: 0 }
  ],
  defaultProps: {
    text: 'Click me',
    variant: 'primary',
    size: 'md',
    disabled: false,
    fullWidth: false,
    onClick: '',
    backgroundColor: '',
    borderWidth: '1',
    borderColor: '',
    boxShadow: 'none',
    opacity: 100,
    zIndex: 0
  }
};

export const inputComponent: ComponentConfig = {
  id: 'input',
  type: 'Input',
  name: 'Text Input',
  icon: '📝',
  category: 'form',
  properties: [
    { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Enter text...' },
    { name: 'label', type: 'text', label: 'Label', defaultValue: '' },
    { name: 'type', type: 'select', label: 'Input Type', defaultValue: 'text', options: ['text', 'email', 'password', 'number', 'tel', 'url'] },
    { name: 'required', type: 'boolean', label: 'Required', defaultValue: false },
    { name: 'disabled', type: 'boolean', label: 'Disabled', defaultValue: false },
    { name: 'fullWidth', type: 'boolean', label: 'Full Width', defaultValue: true }
  ],
  defaultProps: {
    placeholder: 'Enter text...',
    label: '',
    type: 'text',
    required: false,
    disabled: false,
    fullWidth: true
  }
};

export const selectComponent: ComponentConfig = {
  id: 'select',
  type: 'Select',
  name: 'Select Dropdown',
  icon: '📋',
  category: 'form',
  properties: [
    { name: 'label', type: 'text', label: 'Label', defaultValue: '' },
    { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Select an option...' },
    { name: 'options', type: 'array', label: 'Options', defaultValue: ['Option 1', 'Option 2', 'Option 3'] },
    { name: 'required', type: 'boolean', label: 'Required', defaultValue: false },
    { name: 'disabled', type: 'boolean', label: 'Disabled', defaultValue: false }
  ],
  defaultProps: {
    label: '',
    placeholder: 'Select an option...',
    options: ['Option 1', 'Option 2', 'Option 3'],
    required: false,
    disabled: false
  }
};

// Display Components
export const textComponent: ComponentConfig = {
  id: 'text',
  type: 'Text',
  name: 'Text',
  icon: '📄',
  category: 'display',
  properties: [
    { name: 'content', type: 'text', label: 'Text Content', defaultValue: 'Sample text content' },
    { name: 'tag', type: 'select', label: 'HTML Tag', defaultValue: 'p', options: ['p', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'] },
    { name: 'fontSize', type: 'select', label: 'Font Size', defaultValue: 'text-base', options: ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl'] },
    { name: 'fontWeight', type: 'select', label: 'Font Weight', defaultValue: 'font-normal', options: ['font-thin', 'font-normal', 'font-medium', 'font-semibold', 'font-bold'] },
    { name: 'textAlign', type: 'select', label: 'Text Align', defaultValue: 'text-left', options: ['text-left', 'text-center', 'text-right', 'text-justify'] },
    { name: 'textColor', type: 'color', label: 'Text Color', defaultValue: '#000000' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '' },
    { name: 'borderWidth', type: 'select', label: 'Border Width', defaultValue: '0', options: ['0', '1', '2', '4', '8'] },
    { name: 'borderColor', type: 'color', label: 'Border Color', defaultValue: '#e5e7eb' },
    { name: 'boxShadow', type: 'select', label: 'Shadow', defaultValue: 'none', options: ['none', '0 1px 2px 0 rgba(0, 0, 0, 0.05)', '0 1px 3px 0 rgba(0, 0, 0, 0.1)', '0 4px 6px -1px rgba(0, 0, 0, 0.1)', '0 10px 15px -3px rgba(0, 0, 0, 0.1)'] },
    { name: 'opacity', type: 'number', label: 'Opacity (%)', defaultValue: 100 },
    { name: 'zIndex', type: 'number', label: 'Z-Index', defaultValue: 0 }
  ],
  defaultProps: {
    content: 'Sample text content',
    tag: 'p',
    fontSize: 'text-base',
    fontWeight: 'font-normal',
    textAlign: 'text-left',
    textColor: '#000000',
    backgroundColor: '',
    borderWidth: '0',
    borderColor: '#e5e7eb',
    boxShadow: 'none',
    opacity: 100,
    zIndex: 0
  }
};

export const imageComponent: ComponentConfig = {
  id: 'image',
  type: 'Image',
  name: 'Image',
  icon: '🖼️',
  category: 'media',
  properties: [
    { name: 'src', type: 'image', label: 'Image URL', defaultValue: 'https://via.placeholder.com/300x200' },
    { name: 'alt', type: 'text', label: 'Alt Text', defaultValue: 'Image description' },
    { name: 'width', type: 'text', label: 'Width', defaultValue: 'auto' },
    { name: 'height', type: 'text', label: 'Height', defaultValue: 'auto' },
    { name: 'objectFit', type: 'select', label: 'Object Fit', defaultValue: 'cover', options: ['cover', 'contain', 'fill', 'none', 'scale-down'] },
    { name: 'rounded', type: 'select', label: 'Border Radius', defaultValue: 'rounded-none', options: ['rounded-none', 'rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-full'] }
  ],
  defaultProps: {
    src: 'https://via.placeholder.com/300x200',
    alt: 'Image description',
    width: 'auto',
    height: 'auto',
    objectFit: 'cover',
    rounded: 'rounded-md'
  }
};

export const cardComponent: ComponentConfig = {
  id: 'card',
  type: 'Card',
  name: 'Card',
  icon: '🃏',
  category: 'display',
  properties: [
    { name: 'title', type: 'text', label: 'Title', defaultValue: 'Card Title' },
    { name: 'content', type: 'text', label: 'Content', defaultValue: 'Card content goes here...' },
    { name: 'showHeader', type: 'boolean', label: 'Show Header', defaultValue: true },
    { name: 'showFooter', type: 'boolean', label: 'Show Footer', defaultValue: false },
    { name: 'elevation', type: 'select', label: 'Shadow', defaultValue: 'shadow-md', options: ['shadow-none', 'shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl'] }
  ],
  defaultProps: {
    title: 'Card Title',
    content: 'Card content goes here...',
    showHeader: true,
    showFooter: false,
    elevation: 'shadow-md'
  }
};

// Advanced Components
export const dividerComponent: ComponentConfig = {
  id: 'divider',
  type: 'Divider',
  name: 'Divider',
  icon: '➖',
  category: 'advanced',
  properties: [
    { name: 'thickness', type: 'select', label: 'Thickness', defaultValue: '1px', options: ['1px', '2px', '4px', '8px'] },
    { name: 'color', type: 'color', label: 'Color', defaultValue: '#e5e7eb' },
    { name: 'style', type: 'select', label: 'Style', defaultValue: 'solid', options: ['solid', 'dashed', 'dotted'] },
    { name: 'margin', type: 'select', label: 'Margin', defaultValue: 'my-4', options: ['my-1', 'my-2', 'my-4', 'my-6', 'my-8'] }
  ],
  defaultProps: {
    thickness: '1px',
    color: '#e5e7eb',
    style: 'solid',
    margin: 'my-4'
  }
};

export const spacerComponent: ComponentConfig = {
  id: 'spacer',
  type: 'Spacer',
  name: 'Spacer',
  icon: '📏',
  category: 'layout',
  properties: [
    { name: 'height', type: 'select', label: 'Height', defaultValue: 'h-8', options: ['h-2', 'h-4', 'h-8', 'h-12', 'h-16', 'h-20'] },
    { name: 'width', type: 'select', label: 'Width', defaultValue: 'w-full', options: ['w-4', 'w-8', 'w-12', 'w-16', 'w-20', 'w-full'] }
  ],
  defaultProps: {
    height: 'h-8',
    width: 'w-full'
  }
};

export const iconComponent: ComponentConfig = {
  id: 'icon',
  type: 'Icon',
  name: 'Icon',
  icon: '⭐',
  category: 'display',
  properties: [
    { name: 'icon', type: 'select', label: 'Icon', defaultValue: '⭐', options: ['⭐', '❤️', '🔥', '💡', '📧', '📞', '🏠', '⚙️', '🔒', '✅'] },
    { name: 'size', type: 'select', label: 'Size', defaultValue: 'text-2xl', options: ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl', 'text-4xl'] },
    { name: 'color', type: 'color', label: 'Color', defaultValue: '#374151' }
  ],
  defaultProps: {
    icon: '⭐',
    size: 'text-2xl',
    color: '#374151'
  }
};

export const badgeComponent: ComponentConfig = {
  id: 'badge',
  type: 'Badge',
  name: 'Badge',
  icon: '🏷️',
  category: 'display',
  properties: [
    { name: 'text', type: 'text', label: 'Badge Text', defaultValue: 'New' },
    { name: 'variant', type: 'select', label: 'Style', defaultValue: 'blue', options: ['blue', 'green', 'red', 'yellow', 'purple', 'gray'] },
    { name: 'size', type: 'select', label: 'Size', defaultValue: 'md', options: ['sm', 'md', 'lg'] }
  ],
  defaultProps: {
    text: 'New',
    variant: 'blue',
    size: 'md'
  }
};
export const navbarComponent: ComponentConfig = {
  id: 'navbar',
  type: 'Navbar',
  name: 'Navigation Bar',
  icon: '🧭',
  category: 'navigation',
  properties: [
    { name: 'brand', type: 'text', label: 'Brand Name', defaultValue: 'Brand' },
    { name: 'links', type: 'array', label: 'Navigation Links', defaultValue: ['Home', 'About', 'Services', 'Contact'] },
    { name: 'position', type: 'select', label: 'Position', defaultValue: 'static', options: ['static', 'fixed', 'sticky'] },
    { name: 'theme', type: 'select', label: 'Theme', defaultValue: 'light', options: ['light', 'dark'] }
  ],
  defaultProps: {
    brand: 'Brand',
    links: ['Home', 'About', 'Services', 'Contact'],
    position: 'static',
    theme: 'light'
  }
};

// Chart Components
export const lineChartComponent: ComponentConfig = {
  id: 'line-chart',
  type: 'LineChart',
  name: 'Line Chart',
  icon: '📈',
  category: 'chart',
  properties: [
    { name: 'title', type: 'text', label: 'Chart Title', defaultValue: 'Sales Over Time' },
    { name: 'dataSource', type: 'text', label: 'Data Source', defaultValue: 'api/sales-data' },
    { name: 'xAxis', type: 'text', label: 'X-Axis Label', defaultValue: 'Time' },
    { name: 'yAxis', type: 'text', label: 'Y-Axis Label', defaultValue: 'Sales' },
    { name: 'showGrid', type: 'boolean', label: 'Show Grid', defaultValue: true },
    { name: 'showLegend', type: 'boolean', label: 'Show Legend', defaultValue: true },
    { name: 'responsive', type: 'boolean', label: 'Responsive', defaultValue: true },
    { name: 'height', type: 'number', label: 'Height (px)', defaultValue: 400 },
    { name: 'colors', type: 'array', label: 'Colors', defaultValue: ['#3B82F6', '#10B981', '#F59E0B'] }
  ],
  defaultProps: {
    title: 'Sales Over Time',
    dataSource: 'api/sales-data',
    xAxis: 'Time',
    yAxis: 'Sales',
    showGrid: true,
    showLegend: true,
    responsive: true,
    height: 400,
    colors: ['#3B82F6', '#10B981', '#F59E0B']
  }
};

export const barChartComponent: ComponentConfig = {
  id: 'bar-chart',
  type: 'BarChart',
  name: 'Bar Chart',
  icon: '📊',
  category: 'chart',
  properties: [
    { name: 'title', type: 'text', label: 'Chart Title', defaultValue: 'Revenue by Category' },
    { name: 'dataSource', type: 'text', label: 'Data Source', defaultValue: 'api/revenue-data' },
    { name: 'xAxis', type: 'text', label: 'X-Axis Label', defaultValue: 'Category' },
    { name: 'yAxis', type: 'text', label: 'Y-Axis Label', defaultValue: 'Revenue' },
    { name: 'orientation', type: 'select', label: 'Orientation', defaultValue: 'vertical', options: ['vertical', 'horizontal'] },
    { name: 'showGrid', type: 'boolean', label: 'Show Grid', defaultValue: true },
    { name: 'showLegend', type: 'boolean', label: 'Show Legend', defaultValue: true },
    { name: 'responsive', type: 'boolean', label: 'Responsive', defaultValue: true },
    { name: 'height', type: 'number', label: 'Height (px)', defaultValue: 400 },
    { name: 'colors', type: 'array', label: 'Colors', defaultValue: ['#3B82F6', '#10B981', '#F59E0B'] }
  ],
  defaultProps: {
    title: 'Revenue by Category',
    dataSource: 'api/revenue-data',
    xAxis: 'Category',
    yAxis: 'Revenue',
    orientation: 'vertical',
    showGrid: true,
    showLegend: true,
    responsive: true,
    height: 400,
    colors: ['#3B82F6', '#10B981', '#F59E0B']
  }
};

export const pieChartComponent: ComponentConfig = {
  id: 'pie-chart',
  type: 'PieChart',
  name: 'Pie Chart',
  icon: '🥧',
  category: 'chart',
  properties: [
    { name: 'title', type: 'text', label: 'Chart Title', defaultValue: 'Market Share' },
    { name: 'dataSource', type: 'text', label: 'Data Source', defaultValue: 'api/market-data' },
    { name: 'showLabels', type: 'boolean', label: 'Show Labels', defaultValue: true },
    { name: 'showLegend', type: 'boolean', label: 'Show Legend', defaultValue: true },
    { name: 'showValues', type: 'boolean', label: 'Show Values', defaultValue: true },
    { name: 'responsive', type: 'boolean', label: 'Responsive', defaultValue: true },
    { name: 'height', type: 'number', label: 'Height (px)', defaultValue: 400 },
    { name: 'colors', type: 'array', label: 'Colors', defaultValue: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'] }
  ],
  defaultProps: {
    title: 'Market Share',
    dataSource: 'api/market-data',
    showLabels: true,
    showLegend: true,
    showValues: true,
    responsive: true,
    height: 400,
    colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
  }
};

export const areaChartComponent: ComponentConfig = {
  id: 'area-chart',
  type: 'AreaChart',
  name: 'Area Chart',
  icon: '📉',
  category: 'chart',
  properties: [
    { name: 'title', type: 'text', label: 'Chart Title', defaultValue: 'Traffic Analytics' },
    { name: 'dataSource', type: 'text', label: 'Data Source', defaultValue: 'api/traffic-data' },
    { name: 'xAxis', type: 'text', label: 'X-Axis Label', defaultValue: 'Date' },
    { name: 'yAxis', type: 'text', label: 'Y-Axis Label', defaultValue: 'Visitors' },
    { name: 'stackedMode', type: 'boolean', label: 'Stacked Mode', defaultValue: false },
    { name: 'showGrid', type: 'boolean', label: 'Show Grid', defaultValue: true },
    { name: 'showLegend', type: 'boolean', label: 'Show Legend', defaultValue: true },
    { name: 'responsive', type: 'boolean', label: 'Responsive', defaultValue: true },
    { name: 'height', type: 'number', label: 'Height (px)', defaultValue: 400 },
    { name: 'colors', type: 'array', label: 'Colors', defaultValue: ['#3B82F6', '#10B981', '#F59E0B'] }
  ],
  defaultProps: {
    title: 'Traffic Analytics',
    dataSource: 'api/traffic-data',
    xAxis: 'Date',
    yAxis: 'Visitors',
    stackedMode: false,
    showGrid: true,
    showLegend: true,
    responsive: true,
    height: 400,
    colors: ['#3B82F6', '#10B981', '#F59E0B']
  }
};

// Mobile Components
export const mobileContainerComponent: ComponentConfig = {
  id: 'mobile-container',
  type: 'MobileContainer',
  name: 'Mobile Container',
  icon: '📱',
  category: 'mobile',
  properties: [
    { name: 'safeArea', type: 'boolean', label: 'Safe Area', defaultValue: true },
    { name: 'scrollable', type: 'boolean', label: 'Scrollable', defaultValue: true },
    { name: 'refreshControl', type: 'boolean', label: 'Pull to Refresh', defaultValue: false },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#ffffff' },
    { name: 'padding', type: 'select', label: 'Padding', defaultValue: 'p-4', options: ['p-0', 'p-2', 'p-4', 'p-6'] }
  ],
  defaultProps: {
    safeArea: true,
    scrollable: true,
    refreshControl: false,
    backgroundColor: '#ffffff',
    padding: 'p-4'
  }
};

export const mobileHeaderComponent: ComponentConfig = {
  id: 'mobile-header',
  type: 'MobileHeader',
  name: 'Mobile Header',
  icon: '📲',
  category: 'mobile',
  properties: [
    { name: 'title', type: 'text', label: 'Title', defaultValue: 'App Title' },
    { name: 'showBackButton', type: 'boolean', label: 'Show Back Button', defaultValue: false },
    { name: 'rightAction', type: 'select', label: 'Right Action', defaultValue: 'none', options: ['none', 'menu', 'search', 'settings'] },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#3B82F6' },
    { name: 'textColor', type: 'color', label: 'Text Color', defaultValue: '#ffffff' },
    { name: 'elevation', type: 'boolean', label: 'Shadow/Elevation', defaultValue: true }
  ],
  defaultProps: {
    title: 'App Title',
    showBackButton: false,
    rightAction: 'none',
    backgroundColor: '#3B82F6',
    textColor: '#ffffff',
    elevation: true
  }
};

export const touchableComponent: ComponentConfig = {
  id: 'touchable',
  type: 'Touchable',
  name: 'Touchable Area',
  icon: '👆',
  category: 'mobile',
  properties: [
    { name: 'onPress', type: 'text', label: 'On Press Action', defaultValue: '' },
    { name: 'hapticFeedback', type: 'boolean', label: 'Haptic Feedback', defaultValue: true },
    { name: 'activeOpacity', type: 'number', label: 'Active Opacity', defaultValue: 0.7 },
    { name: 'disabled', type: 'boolean', label: 'Disabled', defaultValue: false }
  ],
  defaultProps: {
    onPress: '',
    hapticFeedback: true,
    activeOpacity: 0.7,
    disabled: false
  }
};

// Advanced UI Components
export const modalComponent: ComponentConfig = {
  id: 'modal',
  type: 'Modal',
  name: 'Modal Dialog',
  icon: '🪟',
  category: 'advanced',
  properties: [
    { name: 'title', type: 'text', label: 'Modal Title', defaultValue: 'Modal Title' },
    { name: 'content', type: 'text', label: 'Content', defaultValue: 'Modal content goes here...' },
    { name: 'size', type: 'select', label: 'Size', defaultValue: 'md', options: ['sm', 'md', 'lg', 'xl', 'full'] },
    { name: 'closable', type: 'boolean', label: 'Closable', defaultValue: true },
    { name: 'backdrop', type: 'boolean', label: 'Backdrop', defaultValue: true },
    { name: 'animation', type: 'select', label: 'Animation', defaultValue: 'fade', options: ['fade', 'slide', 'scale'] }
  ],
  defaultProps: {
    title: 'Modal Title',
    content: 'Modal content goes here...',
    size: 'md',
    closable: true,
    backdrop: true,
    animation: 'fade'
  }
};

export const accordionComponent: ComponentConfig = {
  id: 'accordion',
  type: 'Accordion',
  name: 'Accordion',
  icon: '🪗',
  category: 'advanced',
  properties: [
    { name: 'items', type: 'array', label: 'Items', defaultValue: ['Item 1', 'Item 2', 'Item 3'] },
    { name: 'allowMultiple', type: 'boolean', label: 'Allow Multiple Open', defaultValue: false },
    { name: 'defaultOpen', type: 'number', label: 'Default Open Index', defaultValue: 0 },
    { name: 'animation', type: 'boolean', label: 'Animated', defaultValue: true }
  ],
  defaultProps: {
    items: ['Item 1', 'Item 2', 'Item 3'],
    allowMultiple: false,
    defaultOpen: 0,
    animation: true
  }
};

export const tabsComponent: ComponentConfig = {
  id: 'tabs',
  type: 'Tabs',
  name: 'Tabs',
  icon: '📑',
  category: 'advanced',
  properties: [
    { name: 'tabs', type: 'array', label: 'Tab Labels', defaultValue: ['Tab 1', 'Tab 2', 'Tab 3'] },
    { name: 'defaultTab', type: 'number', label: 'Default Active Tab', defaultValue: 0 },
    { name: 'variant', type: 'select', label: 'Style', defaultValue: 'underlined', options: ['underlined', 'pills', 'cards'] },
    { name: 'fullWidth', type: 'boolean', label: 'Full Width', defaultValue: false }
  ],
  defaultProps: {
    tabs: ['Tab 1', 'Tab 2', 'Tab 3'],
    defaultTab: 0,
    variant: 'underlined',
    fullWidth: false
  }
};

export const alertComponent: ComponentConfig = {
  id: 'alert',
  type: 'Alert',
  name: 'Alert',
  icon: '⚠️',
  category: 'advanced',
  properties: [
    { name: 'type', type: 'select', label: 'Alert Type', defaultValue: 'info', options: ['info', 'success', 'warning', 'error'] },
    { name: 'title', type: 'text', label: 'Title', defaultValue: 'Alert Title' },
    { name: 'message', type: 'text', label: 'Message', defaultValue: 'Alert message goes here...' },
    { name: 'dismissible', type: 'boolean', label: 'Dismissible', defaultValue: true },
    { name: 'showIcon', type: 'boolean', label: 'Show Icon', defaultValue: true }
  ],
  defaultProps: {
    type: 'info',
    title: 'Alert Title',
    message: 'Alert message goes here...',
    dismissible: true,
    showIcon: true
  }
};

export const progressComponent: ComponentConfig = {
  id: 'progress',
  type: 'Progress',
  name: 'Progress Bar',
  icon: '📊',
  category: 'advanced',
  properties: [
    { name: 'value', type: 'number', label: 'Progress Value (%)', defaultValue: 50 },
    { name: 'showLabel', type: 'boolean', label: 'Show Label', defaultValue: true },
    { name: 'color', type: 'color', label: 'Progress Color', defaultValue: '#3B82F6' },
    { name: 'backgroundColor', type: 'color', label: 'Background Color', defaultValue: '#E5E7EB' },
    { name: 'height', type: 'select', label: 'Height', defaultValue: 'h-2', options: ['h-1', 'h-2', 'h-3', 'h-4'] },
    { name: 'animated', type: 'boolean', label: 'Animated', defaultValue: false }
  ],
  defaultProps: {
    value: 50,
    showLabel: true,
    color: '#3B82F6',
    backgroundColor: '#E5E7EB',
    height: 'h-2',
    animated: false
  }
};

// Export all components grouped by category
export const componentLibrary: Record<string, ComponentConfig[]> = {
  layout: [containerComponent, gridComponent, flexComponent, spacerComponent],
  form: [buttonComponent, inputComponent, selectComponent],
  display: [textComponent, imageComponent, cardComponent, iconComponent, badgeComponent],
  navigation: [navbarComponent],
  media: [imageComponent],
  chart: [lineChartComponent, barChartComponent, pieChartComponent, areaChartComponent],
  mobile: [mobileContainerComponent, mobileHeaderComponent, touchableComponent],
  advanced: [dividerComponent, modalComponent, accordionComponent, tabsComponent, alertComponent, progressComponent]
};

export const allComponents: ComponentConfig[] = Object.values(componentLibrary).flat();