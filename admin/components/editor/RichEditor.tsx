'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Bold, Italic, Strikethrough, List, ListOrdered,
  Quote, Undo, Redo, Heading1, Heading2, Heading3,
  Link as LinkIcon, Minus, Code, Code2, AlignLeft,
  AlignCenter, AlignRight, RemoveFormatting,
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface RichEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

export default function RichEditor({ content, onChange, placeholder }: RichEditorProps) {
  const [isHtml, setIsHtml] = useState(false);
  const [htmlValue, setHtmlValue] = useState(content);
  

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: placeholder || 'İçerik yazın...' }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setHtmlValue(html);
      onChange(html);
    },
  });
  useEffect(() => {
  if (editor && content && editor.getHTML() !== content) {
    editor.commands.setContent(content, false);
    setHtmlValue(content);
  }
}, [content, editor]);

  if (!editor) return null;

  const addLink = () => {
    const url = window.prompt('Link URL:');
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const addImage = () => {
    const url = window.prompt('Görsel URL:');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const handleHtmlChange = (value: string) => {
    setHtmlValue(value);
    editor.commands.setContent(value, false);
    onChange(value);
  };

  const toolGroups = [
    [
      { icon: Undo, action: () => editor.chain().focus().undo().run(), active: false, title: 'Geri Al' },
      { icon: Redo, action: () => editor.chain().focus().redo().run(), active: false, title: 'İleri Al' },
    ],
    [
      { icon: Heading1, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }), title: 'Başlık 1' },
      { icon: Heading2, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }), title: 'Başlık 2' },
      { icon: Heading3, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }), title: 'Başlık 3' },
    ],
    [
      { icon: Bold, action: () => editor.chain().focus().toggleBold().run(), active: editor.isActive('bold'), title: 'Kalın' },
      { icon: Italic, action: () => editor.chain().focus().toggleItalic().run(), active: editor.isActive('italic'), title: 'İtalik' },
      { icon: Strikethrough, action: () => editor.chain().focus().toggleStrike().run(), active: editor.isActive('strike'), title: 'Üstü Çizili' },
      { icon: Code, action: () => editor.chain().focus().toggleCode().run(), active: editor.isActive('code'), title: 'Kod' },
      { icon: RemoveFormatting, action: () => editor.chain().focus().clearNodes().unsetAllMarks().run(), active: false, title: 'Formatı Temizle' },
    ],
    [
      { icon: AlignLeft, action: () => editor.chain().focus().setNode('paragraph').run(), active: false, title: 'Sola Hizala' },
      { icon: AlignCenter, action: () => editor.chain().focus().setNode('paragraph').run(), active: false, title: 'Ortala' },
      { icon: AlignRight, action: () => editor.chain().focus().setNode('paragraph').run(), active: false, title: 'Sağa Hizala' },
    ],
    [
      { icon: List, action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList'), title: 'Liste' },
      { icon: ListOrdered, action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList'), title: 'Sıralı Liste' },
      { icon: Quote, action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive('blockquote'), title: 'Alıntı' },
      { icon: Code2, action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive('codeBlock'), title: 'Kod Bloğu' },
    ],
    [
      { icon: LinkIcon, action: addLink, active: editor.isActive('link'), title: 'Link Ekle' },
      { icon: Minus, action: () => editor.chain().focus().setHorizontalRule().run(), active: false, title: 'Yatay Çizgi' },
    ],
  ];

  return (
    <div className="border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b bg-gray-50 dark:bg-gray-800">
        {toolGroups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-0.5">
            {gi > 0 && <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1" />}
            {group.map((tool, i) => (
              <Button
                key={i}
                type="button"
                variant="ghost"
                size="icon"
                className={cn('h-7 w-7', tool.active && 'bg-gray-200 dark:bg-gray-600 text-primary')}
                onClick={tool.action}
                title={tool.title}
              >
                <tool.icon className="h-3.5 w-3.5" />
              </Button>
            ))}
          </div>
        ))}
        <div className="ml-auto">
          <Button
            type="button"
            variant={isHtml ? 'default' : 'outline'}
            size="sm"
            className="h-7 text-xs"
            onClick={() => setIsHtml((v) => !v)}
          >
            HTML
          </Button>
        </div>
      </div>

      {/* Editor */}
      {isHtml ? (
        <textarea
          className="w-full p-4 min-h-[300px] font-mono text-sm bg-background focus:outline-none resize-y"
          value={htmlValue}
          onChange={(e) => handleHtmlChange(e.target.value)}
        />
      ) : (
        <EditorContent
          editor={editor}
          className="prose prose-sm dark:prose-invert max-w-none p-4 min-h-[300px] focus:outline-none
            [&_.ProseMirror]:outline-none
            [&_.ProseMirror_h1]:text-3xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h1]:mb-4
            [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-bold [&_.ProseMirror_h2]:mb-3
            [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-bold [&_.ProseMirror_h3]:mb-2
            [&_.ProseMirror_p]:mb-2
            [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:ml-4
            [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:ml-4
            [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-gray-300 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic
            [&_.ProseMirror_code]:bg-gray-100 [&_.ProseMirror_code]:dark:bg-gray-800 [&_.ProseMirror_code]:px-1 [&_.ProseMirror_code]:rounded
            [&_.ProseMirror_pre]:bg-gray-100 [&_.ProseMirror_pre]:dark:bg-gray-800 [&_.ProseMirror_pre]:p-4 [&_.ProseMirror_pre]:rounded [&_.ProseMirror_pre]:overflow-x-auto"
        />
      )}
    </div>
  );
}