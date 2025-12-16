import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";

export default function EditorEmail({ value, onChange }) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            Link.configure({ openOnClick: false }),
            Image,
        ],
        content: value,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
    });

    if (!editor) return null;

    return (
        <div className="border rounded">
            <div className="flex gap-1 border-b p-2 bg-gray-50 flex-wrap">
                <button onClick={() => editor.chain().focus().toggleBold().run()} className="px-2 font-bold">B</button>
                <button onClick={() => editor.chain().focus().toggleItalic().run()} className="px-2 italic">I</button>
                <button onClick={() => editor.chain().focus().toggleUnderline().run()} className="px-2 underline">U</button>

                <button onClick={() => editor.chain().focus().toggleBulletList().run()} className="px-2">• Lista</button>
                <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className="px-2">1. Lista</button>

                <button
                    onClick={() => {
                        const url = window.prompt("URL del enlace");
                        if (url) {
                            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
                        }
                    }}
                    className="px-2"
                >
                    🔗 Link
                </button>

                <button
                    onClick={() => {
                        const url = window.prompt("URL de la imagen");
                        if (url) {
                            editor.chain().focus().setImage({ src: url }).run();
                        }
                    }}
                    className="px-2"
                >
                    🖼 Imagen
                </button>
            </div>

            <EditorContent editor={editor} className="p-3 min-h-[150px]" />
        </div>
    );
}
