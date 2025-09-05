import React from 'react';
import { Droppable } from 'react-beautiful-dnd';
import { DroppedComponent } from '../types';

export interface RenderableComponentProps {
  component: DroppedComponent;
  isSelected?: boolean;
  onClick?: (e?: React.MouseEvent) => void;
  children?: React.ReactNode;
}

// Layout Components
export const ContainerRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick, children }) => {
  const { 
    className, 
    padding, 
    margin, 
    backgroundColor, 
    borderRadius, 
    borderWidth, 
    borderColor, 
    boxShadow, 
    opacity, 
    zIndex 
  } = component.props;
  
  const customStyles: React.CSSProperties = {
    backgroundColor: backgroundColor || '#ffffff',
    borderWidth: borderWidth ? `${borderWidth}px` : '2px',
    borderColor: borderColor || '#e5e7eb',
    borderStyle: 'dashed',
    boxShadow: boxShadow || 'none',
    opacity: opacity ? opacity / 100 : 1,
    zIndex: zIndex || 0
  };
  
  return (
    <Droppable droppableId={`container-${component.id}`} type="NESTED">
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.droppableProps}
          className={`${className} ${padding} ${margin} ${borderRadius} ${
            isSelected ? 'ring-2 ring-blue-500' : ''
          } ${snapshot.isDraggingOver ? 'bg-blue-50 border-blue-400' : ''} min-h-[80px] transition-all duration-200 relative`}
          style={customStyles}
          onClick={onClick}
        >
          {children || (
            <div className="text-gray-400 text-sm p-4 text-center pointer-events-none">
              📦 Container - Drop components here
            </div>
          )}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
};

export const GridRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick, children }) => {
  const { columns, gap, className } = component.props;
  const gridCols = `grid-cols-${columns}`;
  
  return (
    <div
      className={`grid ${gridCols} ${gap} ${className} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      onClick={onClick}
    >
      {children || (
        Array.from({ length: parseInt(columns) }, (_, i) => (
          <div key={i} className="border border-dashed border-gray-300 p-4 text-gray-400 text-sm">
            Grid Cell {i + 1}
          </div>
        ))
      )}
    </div>
  );
};

export const FlexRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick, children }) => {
  const { direction, justify, align, gap, wrap, className } = component.props;
  const flexDirection = direction === 'column' ? 'flex-col' : 'flex-row';
  const justifyContent = `justify-${justify}`;
  const alignItems = `items-${align}`;
  const flexWrap = wrap ? 'flex-wrap' : 'flex-nowrap';
  
  return (
    <div
      className={`flex ${flexDirection} ${justifyContent} ${alignItems} ${gap} ${flexWrap} ${className} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      onClick={onClick}
    >
      {children || <div className="text-gray-400 text-sm">Flex container - drop components here</div>}
    </div>
  );
};

// Form Components
export const ButtonRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { 
    text, 
    variant, 
    size, 
    disabled, 
    fullWidth, 
    backgroundColor, 
    borderWidth, 
    borderColor, 
    boxShadow, 
    opacity, 
    zIndex 
  } = component.props;
  
  const baseClasses = 'font-medium rounded-lg transition-colors duration-200 border';
  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600',
    secondary: 'bg-gray-600 hover:bg-gray-700 text-white border-gray-600',
    outline: 'border-blue-600 text-blue-600 hover:bg-blue-50 bg-white',
    ghost: 'text-blue-600 hover:bg-blue-50 border-transparent bg-white',
    danger: 'bg-red-600 hover:bg-red-700 text-white border-red-600'
  };
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    xl: 'px-8 py-4 text-xl'
  };
  
  const customStyles: React.CSSProperties = {
    backgroundColor: backgroundColor || undefined,
    borderWidth: borderWidth ? `${borderWidth}px` : undefined,
    borderColor: borderColor || undefined,
    boxShadow: boxShadow || undefined,
    opacity: opacity ? opacity / 100 : 1,
    zIndex: zIndex || 0
  };
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant as keyof typeof variantClasses]} ${sizeClasses[size as keyof typeof sizeClasses]} ${
        fullWidth ? 'w-full' : ''
      } ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''} ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
      style={customStyles}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {text}
    </button>
  );
};

export const InputRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { placeholder, label, type, required, disabled, fullWidth } = component.props;
  
  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${isSelected ? 'ring-2 ring-blue-500 rounded' : ''}`} onClick={onClick}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
  );
};

export const SelectRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { label, placeholder, options, required, disabled } = component.props;
  
  return (
    <div className={`w-full ${isSelected ? 'ring-2 ring-blue-500 rounded' : ''}`} onClick={onClick}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <select
        required={required}
        disabled={disabled}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">{placeholder}</option>
        {options.map((option: string, index: number) => (
          <option key={index} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

// Display Components
export const TextRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { 
    content, 
    tag, 
    fontSize, 
    fontWeight, 
    textAlign, 
    textColor, 
    backgroundColor, 
    borderWidth, 
    borderColor, 
    boxShadow, 
    opacity, 
    zIndex 
  } = component.props;
  
  const Tag = tag as keyof JSX.IntrinsicElements;
  
  const customStyles: React.CSSProperties = {
    color: textColor,
    backgroundColor: backgroundColor || undefined,
    borderWidth: borderWidth && borderWidth !== '0' ? `${borderWidth}px` : undefined,
    borderColor: borderColor || undefined,
    borderStyle: borderWidth && borderWidth !== '0' ? 'solid' : undefined,
    boxShadow: boxShadow && boxShadow !== 'none' ? boxShadow : undefined,
    opacity: opacity ? opacity / 100 : 1,
    zIndex: zIndex || 0,
    padding: borderWidth && borderWidth !== '0' ? '0.5rem' : undefined
  };
  
  return (
    <Tag
      className={`${fontSize} ${fontWeight} ${textAlign} ${isSelected ? 'ring-2 ring-blue-500 rounded' : ''}`}
      style={customStyles}
      onClick={onClick}
    >
      {content}
    </Tag>
  );
};

export const ImageRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { src, alt, width, height, objectFit, rounded } = component.props;
  
  return (
    <img
      src={src}
      alt={alt}
      className={`${rounded} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        width: width === 'auto' ? 'auto' : width,
        height: height === 'auto' ? 'auto' : height,
        objectFit
      }}
      onClick={onClick}
    />
  );
};

export const CardRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick, children }) => {
  const { title, content, showHeader, showFooter, elevation } = component.props;
  
  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 ${elevation} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      onClick={onClick}
    >
      {showHeader && (
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
        </div>
      )}
      <div className="px-6 py-4">
        {children || <p className="text-gray-600">{content}</p>}
      </div>
      {showFooter && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <div className="text-sm text-gray-500">Card footer</div>
        </div>
      )}
    </div>
  );
};

// Navigation Components
export const NavbarRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { brand, links, position, theme } = component.props;
  const positionClass = position === 'fixed' ? 'fixed top-0 left-0 right-0 z-50' : position === 'sticky' ? 'sticky top-0 z-50' : '';
  const themeClasses = theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900 border-b';
  
  return (
    <nav
      className={`${themeClasses} ${positionClass} ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
      onClick={onClick}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <span className="text-xl font-bold">{brand}</span>
          </div>
          <div className="flex items-center space-x-8">
            {links.map((link: string, index: number) => (
              <a
                key={index}
                href="#"
                className={`${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'} transition-colors duration-200`}
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export const DividerRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { thickness, color, style, margin } = component.props;
  
  return (
    <div
      className={`${margin} ${isSelected ? 'ring-2 ring-blue-500 rounded' : ''}`}
      onClick={onClick}
    >
      <hr
        style={{
          borderWidth: thickness,
          borderColor: color,
          borderStyle: style,
          margin: 0
        }}
      />
    </div>
  );
};

export const SpacerRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { height, width } = component.props;
  
  return (
    <div
      className={`${height} ${width} ${isSelected ? 'bg-blue-100 border-2 border-dashed border-blue-300' : 'bg-gray-100 border-2 border-dashed border-gray-300'} transition-all duration-200`}
      onClick={onClick}
    >
      {isSelected && (
        <div className="flex items-center justify-center h-full text-xs text-gray-500">
          Spacer
        </div>
      )}
    </div>
  );
};

export const IconRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { icon, size, color } = component.props;
  
  return (
    <div
      className={`inline-flex items-center justify-center ${size} ${isSelected ? 'ring-2 ring-blue-500 rounded' : ''}`}
      style={{ color }}
      onClick={onClick}
    >
      {icon}
    </div>
  );
};

export const BadgeRenderer: React.FC<RenderableComponentProps> = ({ component, isSelected, onClick }) => {
  const { text, variant, size } = component.props;
  
  const variantClasses = {
    blue: 'bg-blue-100 text-blue-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    purple: 'bg-purple-100 text-purple-800',
    gray: 'bg-gray-100 text-gray-800'
  };
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  };
  
  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${
        variantClasses[variant as keyof typeof variantClasses]
      } ${sizeClasses[size as keyof typeof sizeClasses]} ${
        isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''
      }`}
      onClick={onClick}
    >
      {text}
    </span>
  );
};
// Component registry for dynamic rendering
export const componentRenderers = {
  Container: ContainerRenderer,
  Grid: GridRenderer,
  Flex: FlexRenderer,
  Button: ButtonRenderer,
  Input: InputRenderer,
  Select: SelectRenderer,
  Text: TextRenderer,
  Image: ImageRenderer,
  Card: CardRenderer,
  Navbar: NavbarRenderer,
  Divider: DividerRenderer,
  Spacer: SpacerRenderer,
  Icon: IconRenderer,
  Badge: BadgeRenderer
};