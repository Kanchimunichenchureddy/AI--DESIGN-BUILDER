import React, { useState, useRef, useEffect } from 'react';
import { Edit3, Save, X, Type, Palette, AlignLeft, Bold, Italic, Link } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { enhancedAIAgentService } from '../../services/enhancedAIAgentService';

interface EditableElement {
  id: string;
  type: 'text' | 'heading' | 'label' | 'button' | 'link';
  content: string;
  properties: Record<string, any>;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface DynamicContentEditorProps {
  element: EditableElement;
  isEditing: boolean;
  onStartEdit: (elementId: string) => void;
  onSaveEdit: (elementId: string, newContent: string, newProperties: Record<string, any>) => void;
  onCancelEdit: () => void;
  context: any;
}

export const DynamicContentEditor: React.FC<DynamicContentEditorProps> = ({
  element,
  isEditing,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  context
}) => {
  const [editContent, setEditContent] = useState(element.content);
  const [editProperties, setEditProperties] = useState(element.properties);
  const [isAIAssisting, setIsAIAssisting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [showAdvancedEditor, setShowAdvancedEditor] = useState(false);
  
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isEditing && editContent.length > 10) {
      generateAISuggestions();
    }
  }, [editContent, isEditing]);

  const generateAISuggestions = async () => {
    try {
      setIsAIAssisting(true);
      const response = await enhancedAIAgentService.processCommand({
        command: `Suggest 3 alternative versions of this ${element.type}: "${editContent}"`,
        context: { ...context, element_type: element.type, current_content: editContent }
      });
      
      if (response.result && response.result.suggestions) {
        setAiSuggestions(response.result.suggestions);
      }
    } catch (error) {
      console.error('Failed to generate AI suggestions:', error);
    } finally {
      setIsAIAssisting(false);
    }
  };

  const handleSave = async () => {
    try {
      // Use AI to enhance the content if it's significantly different
      if (editContent !== element.content && editContent.length > 5) {
        const response = await enhancedAIAgentService.editContent({
          target_element: {
            id: element.id,
            type: element.type,
            properties: element.properties
          },
          new_content: editContent,
          context
        });

        if (response.result && response.result.changes) {
          onSaveEdit(element.id, editContent, {
            ...editProperties,
            ...response.result.changes.properties
          });
          toast.success('Content updated with AI enhancements!');
        } else {
          onSaveEdit(element.id, editContent, editProperties);
          toast.success('Content updated!');
        }
      } else {
        onSaveEdit(element.id, editContent, editProperties);
        toast.success('Content updated!');
      }
    } catch (error) {
      console.error('Failed to save content:', error);
      toast.error('Failed to save content');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      onCancelEdit();
    }
  };

  const applyAISuggestion = (suggestion: string) => {
    setEditContent(suggestion);
    setAiSuggestions([]);
  };

  const handlePropertyChange = (property: string, value: any) => {
    setEditProperties(prev => ({ ...prev, [property]: value }));
  };

  const formatText = (format: 'bold' | 'italic') => {
    const textarea = inputRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = editContent.slice(start, end);
    
    if (selectedText) {
      let formattedText = '';
      if (format === 'bold') {
        formattedText = `**${selectedText}**`;
      } else if (format === 'italic') {
        formattedText = `*${selectedText}*`;
      }
      
      const newContent = editContent.slice(0, start) + formattedText + editContent.slice(end);
      setEditContent(newContent);
    }
  };

  const insertLink = () => {
    const url = prompt('Enter URL:');
    const text = prompt('Enter link text:') || 'Link';
    if (url) {
      const linkText = `[${text}](${url})`;
      setEditContent(prev => prev + ' ' + linkText);
    }
  };

  const renderEditingInterface = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-4 min-w-96"
      style={{
        top: element.position.y - 10,
        left: element.position.x,
        maxWidth: '500px'
      }}
      ref={editorRef}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <Type className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">
            Edit {element.type}
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setShowAdvancedEditor(!showAdvancedEditor)}
            className="p-1 text-gray-500 hover:text-gray-700 rounded"
            title="Advanced Options"
          >
            <Palette className="w-4 h-4" />
          </button>
          <button
            onClick={onCancelEdit}
            className="p-1 text-gray-500 hover:text-red-500 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Editor */}
      <div className="space-y-3">
        {/* Text Formatting Toolbar */}
        <div className="flex items-center space-x-2 py-2 border-b border-gray-100">
          <button
            onClick={() => formatText('bold')}
            className="p-1 text-gray-600 hover:text-gray-800 rounded"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => formatText('italic')}
            className="p-1 text-gray-600 hover:text-gray-800 rounded"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={insertLink}
            className="p-1 text-gray-600 hover:text-gray-800 rounded"
            title="Insert Link"
          >
            <Link className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-gray-300" />
          <button
            onClick={() => handlePropertyChange('textAlign', 'left')}
            className={`p-1 rounded ${editProperties.textAlign === 'left' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:text-gray-800'}`}
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Content Input */}
        <textarea
          ref={inputRef}
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          rows={element.type === 'heading' ? 2 : 4}
          placeholder={`Enter ${element.type} content...`}
        />

        {/* AI Suggestions */}
        {aiSuggestions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-purple-600">AI Suggestions</span>
            </div>
            {aiSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => applyAISuggestion(suggestion)}
                className="w-full text-left p-2 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 text-sm"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Advanced Properties */}
        <AnimatePresence>
          {showAdvancedEditor && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-3 border-t border-gray-200 pt-3"
            >
              <h4 className="text-sm font-medium text-gray-700">Advanced Properties</h4>
              
              {/* Font Size */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Font Size
                </label>
                <select
                  value={editProperties.fontSize || 'text-base'}
                  onChange={(e) => handlePropertyChange('fontSize', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded text-sm"
                >
                  <option value="text-xs">Extra Small</option>
                  <option value="text-sm">Small</option>
                  <option value="text-base">Base</option>
                  <option value="text-lg">Large</option>
                  <option value="text-xl">Extra Large</option>
                  <option value="text-2xl">2X Large</option>
                </select>
              </div>

              {/* Font Weight */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Font Weight
                </label>
                <select
                  value={editProperties.fontWeight || 'font-normal'}
                  onChange={(e) => handlePropertyChange('fontWeight', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded text-sm"
                >
                  <option value="font-thin">Thin</option>
                  <option value="font-normal">Normal</option>
                  <option value="font-medium">Medium</option>
                  <option value="font-semibold">Semi Bold</option>
                  <option value="font-bold">Bold</option>
                </select>
              </div>

              {/* Text Color */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Text Color
                </label>
                <input
                  type="color"
                  value={editProperties.textColor || '#000000'}
                  onChange={(e) => handlePropertyChange('textColor', e.target.value)}
                  className="w-full h-8 border border-gray-300 rounded"
                />
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Background Color
                </label>
                <input
                  type="color"
                  value={editProperties.backgroundColor || '#ffffff'}
                  onChange={(e) => handlePropertyChange('backgroundColor', e.target.value)}
                  className="w-full h-8 border border-gray-300 rounded"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            {isAIAssisting && (
              <div className="flex items-center space-x-2 text-sm text-purple-600">
                <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                <span>AI assisting...</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onCancelEdit}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center space-x-1"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderDisplayMode = () => {
    const baseClasses = "relative group cursor-pointer transition-all duration-200";
    const hoverClasses = "hover:bg-blue-50 hover:border-blue-200";
    
    return (
      <div
        className={`${baseClasses} ${hoverClasses} border-2 border-transparent rounded p-1`}
        onClick={() => onStartEdit(element.id)}
        style={{
          color: editProperties.textColor,
          backgroundColor: editProperties.backgroundColor,
          fontSize: editProperties.fontSize?.replace('text-', '') || 'inherit',
          fontWeight: editProperties.fontWeight?.replace('font-', '') || 'normal'
        }}
      >
        {/* Content Display */}
        <div className="min-h-[1.5rem]">
          {element.content || `Click to edit ${element.type}`}
        </div>
        
        {/* Edit Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="bg-blue-600 text-white p-1 rounded shadow-lg flex items-center space-x-1">
            <Edit3 className="w-3 h-3" />
            <span className="text-xs">Edit</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      {renderDisplayMode()}
      <AnimatePresence>
        {isEditing && renderEditingInterface()}
      </AnimatePresence>
    </div>
  );
};

// Hook for managing editable content
export const useEditableContent = () => {
  const [editingElement, setEditingElement] = useState<string | null>(null);
  const [elements, setElements] = useState<Record<string, EditableElement>>({});

  const startEdit = (elementId: string) => {
    setEditingElement(elementId);
  };

  const saveEdit = (elementId: string, newContent: string, newProperties: Record<string, any>) => {
    setElements(prev => ({
      ...prev,
      [elementId]: {
        ...prev[elementId],
        content: newContent,
        properties: newProperties
      }
    }));
    setEditingElement(null);
  };

  const cancelEdit = () => {
    setEditingElement(null);
  };

  const addElement = (element: EditableElement) => {
    setElements(prev => ({
      ...prev,
      [element.id]: element
    }));
  };

  const removeElement = (elementId: string) => {
    setElements(prev => {
      const { [elementId]: removed, ...rest } = prev;
      return rest;
    });
  };

  return {
    elements,
    editingElement,
    startEdit,
    saveEdit,
    cancelEdit,
    addElement,
    removeElement
  };
};