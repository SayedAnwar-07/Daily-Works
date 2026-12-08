import Image from "@tiptap/extension-image";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import { Trash2 } from "lucide-react";

function ImageView({ node, deleteNode }) {
  return (
    <NodeViewWrapper className="dlt-image-block" contentEditable={false}>
      <div className="dlt-image-frame">
        <img src={node.attrs.src} alt={node.attrs.alt || "Note attachment"} draggable={false} />
        <div className="dlt-image-caption">
          <span>Attached image</span>
          <button type="button" className="dlt-image-remove" aria-label="Remove image from note"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => { event.preventDefault(); event.stopPropagation(); deleteNode(); }}>
            <Trash2 size={14} /> Remove
          </button>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

const NoteImageNode = Image.extend({
  addNodeView() { return ReactNodeViewRenderer(ImageView); },
}).configure({ inline: false, allowBase64: false });

export default NoteImageNode;
