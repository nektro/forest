(()=>{var WA=Object.defineProperty,Q=(A,n)=>WA(A,"name",{value:n,configurable:!0}),sn=class{static{Q(this,"Edit")}startPosition;oldEndPosition;newEndPosition;startIndex;oldEndIndex;newEndIndex;constructor({startIndex:A,oldEndIndex:n,newEndIndex:I,startPosition:e,oldEndPosition:C,newEndPosition:t}){this.startIndex=A>>>0,this.oldEndIndex=n>>>0,this.newEndIndex=I>>>0,this.startPosition=e,this.oldEndPosition=C,this.newEndPosition=t}editPoint(A,n){let I=n,e={...A};if(n>=this.oldEndIndex){I=this.newEndIndex+(n-this.oldEndIndex);let C=A.row;e.row=this.newEndPosition.row+(A.row-this.oldEndPosition.row),e.column=C===this.oldEndPosition.row?this.newEndPosition.column+(A.column-this.oldEndPosition.column):A.column}else if(n>this.startIndex)I=this.newEndIndex,e.row=this.newEndPosition.row,e.column=this.newEndPosition.column;return{point:e,index:I}}editRange(A){let n={startIndex:A.startIndex,startPosition:{...A.startPosition},endIndex:A.endIndex,endPosition:{...A.endPosition}};if(A.endIndex>=this.oldEndIndex){if(A.endIndex!==Number.MAX_SAFE_INTEGER){if(n.endIndex=this.newEndIndex+(A.endIndex-this.oldEndIndex),n.endPosition={row:this.newEndPosition.row+(A.endPosition.row-this.oldEndPosition.row),column:A.endPosition.row===this.oldEndPosition.row?this.newEndPosition.column+(A.endPosition.column-this.oldEndPosition.column):A.endPosition.column},n.endIndex<this.newEndIndex)n.endIndex=Number.MAX_SAFE_INTEGER,n.endPosition={row:Number.MAX_SAFE_INTEGER,column:Number.MAX_SAFE_INTEGER}}}else if(A.endIndex>this.startIndex)n.endIndex=this.startIndex,n.endPosition={...this.startPosition};if(A.startIndex>=this.oldEndIndex){if(n.startIndex=this.newEndIndex+(A.startIndex-this.oldEndIndex),n.startPosition={row:this.newEndPosition.row+(A.startPosition.row-this.oldEndPosition.row),column:A.startPosition.row===this.oldEndPosition.row?this.newEndPosition.column+(A.startPosition.column-this.oldEndPosition.column):A.startPosition.column},n.startIndex<this.newEndIndex)n.startIndex=Number.MAX_SAFE_INTEGER,n.startPosition={row:Number.MAX_SAFE_INTEGER,column:Number.MAX_SAFE_INTEGER}}else if(A.startIndex>this.startIndex)n.startIndex=this.startIndex,n.startPosition={...this.startPosition};return n}},_A=2,r=4,gA=4*r,F=5*r,J=2*r,W=2*r+2*J,S={row:0,column:0},Y=Symbol("INTERNAL");function j(A){if(A!==Y)throw Error("Illegal constructor")}Q(j,"assertInternal");function V(A){return!!A&&typeof A.row==="number"&&typeof A.column==="number"}Q(V,"isPoint");function uA(A){g=A}Q(uA,"setModule");var g;function P(A){try{return new FinalizationRegistry(A)}catch(n){console.error("Unsupported FinalizationRegistry:",n);return}}Q(P,"newFinalizer");var DA=P((A)=>{g._ts_lookahead_iterator_delete(A)}),ZA=class{static{Q(this,"LookaheadIterator")}[0]=0;language;positioned=!1;constructor(A,n,I){j(A),this[0]=n,this.language=I,DA?.register(this,n,this)}get currentTypeId(){return this.positioned?g._ts_lookahead_iterator_current_symbol(this[0]):null}get currentType(){let A=this.currentTypeId;if(A===null)return null;return this.language.types[A]??g.UTF8ToString(g._ts_language_symbol_name(this.language[0],A))}delete(){DA?.unregister(this),g._ts_lookahead_iterator_delete(this[0]),this[0]=0}reset(A,n){if(g._ts_lookahead_iterator_reset(this[0],A[0],n))return this.language=A,this.positioned=!1,!0;return!1}resetState(A){if(!g._ts_lookahead_iterator_reset_state(this[0],A))return!1;return this.positioned=!1,!0}[Symbol.iterator](){return{next:Q(()=>{this.positioned=Boolean(g._ts_lookahead_iterator_next(this[0]));let A=this.currentType;return A===null?{done:!0,value:""}:{done:!1,value:A}},"next")}}};function QA(A,n,I,e){let C=I-n,t=A.textCallback(n,e);if(t){n+=t.length;while(n<I){let B=A.textCallback(n,e);if(B&&B.length>0)n+=B.length,t+=B;else break}if(n>I)t=t.slice(0,C)}return t??""}Q(QA,"getText");var wA=P((A)=>{g._ts_tree_delete(A)}),zA=class A{static{Q(this,"Tree")}[0]=0;textCallback;language;constructor(n,I,e,C){j(n),this[0]=I,this.language=e,this.textCallback=C,wA?.register(this,I,this)}copy(){let n=g._ts_tree_copy(this[0]);return new A(Y,n,this.language,this.textCallback)}delete(){wA?.unregister(this),g._ts_tree_delete(this[0]),this[0]=0}get rootNode(){return g._ts_tree_root_node_wasm(this[0]),u(this)}rootNodeWithOffset(n,I){let e=a+F;return g.setValue(e,n,"i32"),M(e+r,I),g._ts_tree_root_node_with_offset_wasm(this[0]),u(this)}edit(n){NA(n),g._ts_tree_edit_wasm(this[0])}walk(){return this.rootNode.walk()}getChangedRanges(n){if(!(n instanceof A))throw TypeError("Argument must be a Tree");g._ts_tree_get_changed_ranges_wasm(this[0],n[0]);let I=g.getValue(a,"i32"),e=g.getValue(a+r,"i32"),C=Array(I);if(I>0){let t=e;for(let B=0;B<I;B++)C[B]=Z(t),t+=W;g._free(e)}return C}getIncludedRanges(){g._ts_tree_included_ranges_wasm(this[0]);let n=g.getValue(a,"i32"),I=g.getValue(a+r,"i32"),e=Array(n);if(n>0){let C=I;for(let t=0;t<n;t++)e[t]=Z(C),C+=W;g._free(I)}return e}},yA=P((A)=>{h({handles:A}),g._ts_tree_cursor_delete_wasm(0)}),$A=class A{static{Q(this,"TreeCursor")}handles=[0,0,0,0];tree;constructor(n,I){j(n),this.tree=I,K(this),yA?.register(this,this.handles,this)}copy(){return h(this),g._ts_tree_cursor_copy_wasm(this.tree[0]),new A(Y,this.tree)}delete(){yA?.unregister(this),h(this),g._ts_tree_cursor_delete_wasm(this.tree[0]),this.handles.fill(0)}get currentNode(){return h(this),g._ts_tree_cursor_current_node_wasm(this.tree[0]),u(this.tree)}get currentFieldId(){return h(this),g._ts_tree_cursor_current_field_id_wasm(this.tree[0])}get currentFieldName(){return this.tree.language.fields[this.currentFieldId]}get currentDepth(){return h(this),g._ts_tree_cursor_current_depth_wasm(this.tree[0])}get currentDescendantIndex(){return h(this),g._ts_tree_cursor_current_descendant_index_wasm(this.tree[0])}get nodeType(){return this.tree.language.types[this.nodeTypeId]||"ERROR"}get nodeTypeId(){return h(this),g._ts_tree_cursor_current_node_type_id_wasm(this.tree[0])}get nodeStateId(){return h(this),g._ts_tree_cursor_current_node_state_id_wasm(this.tree[0])}get nodeId(){return h(this),g._ts_tree_cursor_current_node_id_wasm(this.tree[0])}get nodeIsNamed(){return h(this),g._ts_tree_cursor_current_node_is_named_wasm(this.tree[0])===1}get nodeIsMissing(){return h(this),g._ts_tree_cursor_current_node_is_missing_wasm(this.tree[0])===1}get nodeText(){h(this);let n=g._ts_tree_cursor_start_index_wasm(this.tree[0]),I=g._ts_tree_cursor_end_index_wasm(this.tree[0]);g._ts_tree_cursor_start_position_wasm(this.tree[0]);let e=q(a);return QA(this.tree,n,I,e)}get startPosition(){return h(this),g._ts_tree_cursor_start_position_wasm(this.tree[0]),q(a)}get endPosition(){return h(this),g._ts_tree_cursor_end_position_wasm(this.tree[0]),q(a)}get startIndex(){return h(this),g._ts_tree_cursor_start_index_wasm(this.tree[0])}get endIndex(){return h(this),g._ts_tree_cursor_end_index_wasm(this.tree[0])}gotoFirstChild(){h(this);let n=g._ts_tree_cursor_goto_first_child_wasm(this.tree[0]);return K(this),n===1}gotoLastChild(){h(this);let n=g._ts_tree_cursor_goto_last_child_wasm(this.tree[0]);return K(this),n===1}gotoParent(){h(this);let n=g._ts_tree_cursor_goto_parent_wasm(this.tree[0]);return K(this),n===1}gotoNextSibling(){h(this);let n=g._ts_tree_cursor_goto_next_sibling_wasm(this.tree[0]);return K(this),n===1}gotoPreviousSibling(){h(this);let n=g._ts_tree_cursor_goto_previous_sibling_wasm(this.tree[0]);return K(this),n===1}gotoDescendant(n){h(this),g._ts_tree_cursor_goto_descendant_wasm(this.tree[0],n),K(this)}gotoFirstChildForIndex(n){h(this),g.setValue(a+gA,n,"i32");let I=g._ts_tree_cursor_goto_first_child_for_index_wasm(this.tree[0]);return K(this),I===1}gotoFirstChildForPosition(n){h(this),M(a+gA,n);let I=g._ts_tree_cursor_goto_first_child_for_position_wasm(this.tree[0]);return K(this),I===1}reset(n){D(n),h(this,a+F),g._ts_tree_cursor_reset_wasm(n.tree[0]),K(this),this.tree=n.tree}resetTo(n){h(this,a),h(n,a+gA),g._ts_tree_cursor_reset_to_wasm(this.tree[0],n.tree[0]),K(this),this.tree=n.tree}},An=class{static{Q(this,"Node")}[0]=0;_children;_namedChildren;constructor(A,{id:n,tree:I,startIndex:e,startPosition:C,other:t}){j(A),this[0]=t,this.id=n,this.tree=I,this.startIndex=e,this.startPosition=C}id;startIndex;startPosition;tree;get typeId(){return D(this),g._ts_node_symbol_wasm(this.tree[0])}get grammarId(){return D(this),g._ts_node_grammar_symbol_wasm(this.tree[0])}get type(){return this.tree.language.types[this.typeId]||"ERROR"}get grammarType(){return this.tree.language.types[this.grammarId]||"ERROR"}get isNamed(){return D(this),g._ts_node_is_named_wasm(this.tree[0])===1}get isExtra(){return D(this),g._ts_node_is_extra_wasm(this.tree[0])===1}get isError(){return D(this),g._ts_node_is_error_wasm(this.tree[0])===1}get isMissing(){return D(this),g._ts_node_is_missing_wasm(this.tree[0])===1}get hasChanges(){return D(this),g._ts_node_has_changes_wasm(this.tree[0])===1}get hasError(){return D(this),g._ts_node_has_error_wasm(this.tree[0])===1}get endIndex(){return D(this),g._ts_node_end_index_wasm(this.tree[0])}get endPosition(){return D(this),g._ts_node_end_point_wasm(this.tree[0]),q(a)}get text(){return QA(this.tree,this.startIndex,this.endIndex,this.startPosition)}get parseState(){return D(this),g._ts_node_parse_state_wasm(this.tree[0])}get nextParseState(){return D(this),g._ts_node_next_parse_state_wasm(this.tree[0])}equals(A){return this.tree===A.tree&&this.id===A.id}child(A){return D(this),g._ts_node_child_wasm(this.tree[0],A),u(this.tree)}namedChild(A){return D(this),g._ts_node_named_child_wasm(this.tree[0],A),u(this.tree)}childForFieldId(A){return D(this),g._ts_node_child_by_field_id_wasm(this.tree[0],A),u(this.tree)}childForFieldName(A){let n=this.tree.language.fields.indexOf(A);if(n!==-1)return this.childForFieldId(n);return null}fieldNameForChild(A){D(this);let n=g._ts_node_field_name_for_child_wasm(this.tree[0],A);if(!n)return null;return g.AsciiToString(n)}fieldNameForNamedChild(A){D(this);let n=g._ts_node_field_name_for_named_child_wasm(this.tree[0],A);if(!n)return null;return g.AsciiToString(n)}childrenForFieldName(A){let n=this.tree.language.fields.indexOf(A);if(n!==-1&&n!==0)return this.childrenForFieldId(n);return[]}childrenForFieldId(A){D(this),g._ts_node_children_by_field_id_wasm(this.tree[0],A);let n=g.getValue(a,"i32"),I=g.getValue(a+r,"i32"),e=Array(n);if(n>0){let C=I;for(let t=0;t<n;t++)e[t]=u(this.tree,C),C+=F;g._free(I)}return e}firstChildForIndex(A){D(this);let n=a+F;return g.setValue(n,A,"i32"),g._ts_node_first_child_for_byte_wasm(this.tree[0]),u(this.tree)}firstNamedChildForIndex(A){D(this);let n=a+F;return g.setValue(n,A,"i32"),g._ts_node_first_named_child_for_byte_wasm(this.tree[0]),u(this.tree)}get childCount(){return D(this),g._ts_node_child_count_wasm(this.tree[0])}get namedChildCount(){return D(this),g._ts_node_named_child_count_wasm(this.tree[0])}get firstChild(){return this.child(0)}get firstNamedChild(){return this.namedChild(0)}get lastChild(){return this.child(this.childCount-1)}get lastNamedChild(){return this.namedChild(this.namedChildCount-1)}get children(){if(!this._children){D(this),g._ts_node_children_wasm(this.tree[0]);let A=g.getValue(a,"i32"),n=g.getValue(a+r,"i32");if(this._children=Array(A),A>0){let I=n;for(let e=0;e<A;e++)this._children[e]=u(this.tree,I),I+=F;g._free(n)}}return this._children}get namedChildren(){if(!this._namedChildren){D(this),g._ts_node_named_children_wasm(this.tree[0]);let A=g.getValue(a,"i32"),n=g.getValue(a+r,"i32");if(this._namedChildren=Array(A),A>0){let I=n;for(let e=0;e<A;e++)this._namedChildren[e]=u(this.tree,I),I+=F;g._free(n)}}return this._namedChildren}descendantsOfType(A,n=S,I=S){if(!Array.isArray(A))A=[A];let e=[],C=this.tree.language.types;for(let s=0,d=C.length;s<d;s++)if(A.includes(C[s]))e.push(s);if(A.includes("ERROR"))e.push(65535);let t=g._malloc(r*e.length);for(let s=0,d=e.length;s<d;s++)g.setValue(t+s*r,e[s],"i32");D(this),g._ts_node_descendants_of_type_wasm(this.tree[0],t,e.length,n.row,n.column,I.row,I.column);let B=g.getValue(a,"i32"),E=g.getValue(a+r,"i32"),o=Array(B);if(B>0){let s=E;for(let d=0;d<B;d++)o[d]=u(this.tree,s),s+=F}return g._free(E),g._free(t),o}get nextSibling(){return D(this),g._ts_node_next_sibling_wasm(this.tree[0]),u(this.tree)}get previousSibling(){return D(this),g._ts_node_prev_sibling_wasm(this.tree[0]),u(this.tree)}get nextNamedSibling(){return D(this),g._ts_node_next_named_sibling_wasm(this.tree[0]),u(this.tree)}get previousNamedSibling(){return D(this),g._ts_node_prev_named_sibling_wasm(this.tree[0]),u(this.tree)}get descendantCount(){return D(this),g._ts_node_descendant_count_wasm(this.tree[0])}get parent(){return D(this),g._ts_node_parent_wasm(this.tree[0]),u(this.tree)}childWithDescendant(A){return D(this),D(A,1),g._ts_node_child_with_descendant_wasm(this.tree[0]),u(this.tree)}descendantForIndex(A,n=A){if(typeof A!=="number"||typeof n!=="number")throw Error("Arguments must be numbers");D(this);let I=a+F;return g.setValue(I,A,"i32"),g.setValue(I+r,n,"i32"),g._ts_node_descendant_for_index_wasm(this.tree[0]),u(this.tree)}namedDescendantForIndex(A,n=A){if(typeof A!=="number"||typeof n!=="number")throw Error("Arguments must be numbers");D(this);let I=a+F;return g.setValue(I,A,"i32"),g.setValue(I+r,n,"i32"),g._ts_node_named_descendant_for_index_wasm(this.tree[0]),u(this.tree)}descendantForPosition(A,n=A){if(!V(A)||!V(n))throw Error("Arguments must be {row, column} objects");D(this);let I=a+F;return M(I,A),M(I+J,n),g._ts_node_descendant_for_position_wasm(this.tree[0]),u(this.tree)}namedDescendantForPosition(A,n=A){if(!V(A)||!V(n))throw Error("Arguments must be {row, column} objects");D(this);let I=a+F;return M(I,A),M(I+J,n),g._ts_node_named_descendant_for_position_wasm(this.tree[0]),u(this.tree)}walk(){return D(this),g._ts_tree_cursor_new_wasm(this.tree[0]),new $A(Y,this.tree)}edit(A){let{point:n,index:I}=A.editPoint(this.startPosition,this.startIndex);this.startPosition=n,this.startIndex=I}toString(){D(this);let A=g._ts_node_to_string_wasm(this.tree[0]),n=g.AsciiToString(A);return g._free(A),n}};function CA(A,n,I,e,C){for(let t=0,B=C.length;t<B;t++){let E=g.getValue(I,"i32");I+=r;let o=u(n,I);I+=F,C[t]={patternIndex:e,name:A.captureNames[E],node:o}}return I}Q(CA,"unmarshalCaptures");function D(A,n=0){let I=a+n*F;g.setValue(I,A.id,"i32"),I+=r,g.setValue(I,A.startIndex,"i32"),I+=r,g.setValue(I,A.startPosition.row,"i32"),I+=r,g.setValue(I,A.startPosition.column,"i32"),I+=r,g.setValue(I,A[0],"i32")}Q(D,"marshalNode");function u(A,n=a){let I=g.getValue(n,"i32");if(n+=r,I===0)return null;let e=g.getValue(n,"i32");n+=r;let C=g.getValue(n,"i32");n+=r;let t=g.getValue(n,"i32");n+=r;let B=g.getValue(n,"i32");return new An(Y,{id:I,tree:A,startIndex:e,startPosition:{row:C,column:t},other:B})}Q(u,"unmarshalNode");function h({handles:A},n=a){g.setValue(n+0*r,A[0],"i32"),g.setValue(n+1*r,A[1],"i32"),g.setValue(n+2*r,A[2],"i32"),g.setValue(n+3*r,A[3],"i32")}Q(h,"marshalTreeCursor");function K({handles:A}){A[0]=g.getValue(a+0*r,"i32"),A[1]=g.getValue(a+1*r,"i32"),A[2]=g.getValue(a+2*r,"i32"),A[3]=g.getValue(a+3*r,"i32")}Q(K,"unmarshalTreeCursor");function M(A,n){g.setValue(A,n.row,"i32"),g.setValue(A+r,n.column,"i32")}Q(M,"marshalPoint");function q(A){return{row:g.getValue(A,"i32")>>>0,column:g.getValue(A+r,"i32")>>>0}}Q(q,"unmarshalPoint");function pA(A,n){M(A,n.startPosition),A+=J,M(A,n.endPosition),A+=J,g.setValue(A,n.startIndex,"i32"),A+=r,g.setValue(A,n.endIndex,"i32"),A+=r}Q(pA,"marshalRange");function Z(A){let n={};return n.startPosition=q(A),A+=J,n.endPosition=q(A),A+=J,n.startIndex=g.getValue(A,"i32")>>>0,A+=r,n.endIndex=g.getValue(A,"i32")>>>0,n}Q(Z,"unmarshalRange");function NA(A,n=a){M(n,A.startPosition),n+=J,M(n,A.oldEndPosition),n+=J,M(n,A.newEndPosition),n+=J,g.setValue(n,A.startIndex,"i32"),n+=r,g.setValue(n,A.oldEndIndex,"i32"),n+=r,g.setValue(n,A.newEndIndex,"i32"),n+=r}Q(NA,"marshalEdit");function RA(A){let n=g.getValue(A,"i32"),I=g.getValue(A+=r,"i32"),e=g.getValue(A+=r,"i32");return{major_version:n,minor_version:I,patch_version:e}}Q(RA,"unmarshalLanguageMetadata");var nn=/^tree_sitter_\w+$/,z=class A{static{Q(this,"Language")}[0]=0;types;fields;constructor(n,I){j(n),this[0]=I,this.types=Array(g._ts_language_symbol_count(this[0]));for(let e=0,C=this.types.length;e<C;e++)if(g._ts_language_symbol_type(this[0],e)<2)this.types[e]=g.UTF8ToString(g._ts_language_symbol_name(this[0],e));this.fields=Array(g._ts_language_field_count(this[0])+1);for(let e=0,C=this.fields.length;e<C;e++){let t=g._ts_language_field_name_for_id(this[0],e);if(t!==0)this.fields[e]=g.UTF8ToString(t);else this.fields[e]=null}}get name(){let n=g._ts_language_name(this[0]);if(n===0)return null;return g.UTF8ToString(n)}get abiVersion(){return g._ts_language_abi_version(this[0])}get metadata(){if(g._ts_language_metadata_wasm(this[0]),g.getValue(a,"i32")===0)return null;return RA(a+r)}get fieldCount(){return this.fields.length-1}get stateCount(){return g._ts_language_state_count(this[0])}fieldIdForName(n){let I=this.fields.indexOf(n);return I!==-1?I:null}fieldNameForId(n){return this.fields[n]??null}idForNodeType(n,I){let e=g.lengthBytesUTF8(n),C=g._malloc(e+1);g.stringToUTF8(n,C,e+1);let t=g._ts_language_symbol_for_name(this[0],C,e,I?1:0);return g._free(C),t||null}get nodeTypeCount(){return g._ts_language_symbol_count(this[0])}nodeTypeForId(n){let I=g._ts_language_symbol_name(this[0],n);return I?g.UTF8ToString(I):null}nodeTypeIsNamed(n){return g._ts_language_type_is_named_wasm(this[0],n)?!0:!1}nodeTypeIsVisible(n){return g._ts_language_type_is_visible_wasm(this[0],n)?!0:!1}get supertypes(){g._ts_language_supertypes_wasm(this[0]);let n=g.getValue(a,"i32"),I=g.getValue(a+r,"i32"),e=Array(n);if(n>0){let C=I;for(let t=0;t<n;t++)e[t]=g.getValue(C,"i16"),C+=_A}return e}subtypes(n){g._ts_language_subtypes_wasm(this[0],n);let I=g.getValue(a,"i32"),e=g.getValue(a+r,"i32"),C=Array(I);if(I>0){let t=e;for(let B=0;B<I;B++)C[B]=g.getValue(t,"i16"),t+=_A}return C}nextState(n,I){return g._ts_language_next_state(this[0],n,I)}lookaheadIterator(n){let I=g._ts_lookahead_iterator_new(this[0],n);if(I)return new ZA(Y,I,this);return null}static async load(n){let I;if(n instanceof Uint8Array)I=n;else if(globalThis.process?.versions.node){let C=await import("fs/promises");I=await C.readFile(n)}else{let C=await fetch(n);if(!C.ok){let B=await C.text();throw Error(`Language.load failed with status ${C.status}.

${B}`)}let t=C.clone();try{I=await WebAssembly.compileStreaming(C)}catch(B){console.error("wasm streaming compile failed:",B),console.error("falling back to ArrayBuffer instantiation"),I=new Uint8Array(await t.arrayBuffer())}}let e=await g.loadWebAssemblyModule(I,{loadAsync:!0});return A.loadFromWasmExports(e,{sync:!1})}static loadFromWasmExports(n,{sync:I}){let e=Object.keys(n),C=e.find((B)=>nn.test(B)&&!B.includes("external_scanner_"));if(!C)throw console.log(`Couldn't find language function in Wasm file. Symbols:
${JSON.stringify(e,null,2)}`),Error(`Language.${I?"loadSync":"load"} failed: no language function found in Wasm file`);let t=n[C]();return new A(Y,t)}static loadSync(n){let I=g.loadWebAssemblyModule(n,{loadAsync:!1});return A.loadFromWasmExports(I,{sync:!0})}};async function SA(moduleArg={}){var moduleRtn,Module=moduleArg,ENVIRONMENT_IS_WEB=typeof window=="object",ENVIRONMENT_IS_WORKER=typeof WorkerGlobalScope<"u",ENVIRONMENT_IS_NODE=typeof process=="object"&&process.versions?.node&&process.type!="renderer";if(ENVIRONMENT_IS_NODE){let{createRequire:A}=await import("module");var require=A("")}Module.currentQueryProgressCallback=null,Module.currentProgressCallback=null,Module.currentLogCallback=null,Module.currentParseCallback=null;var arguments_=[],thisProgram="./this.program",quit_=Q((A,n)=>{throw n},"quit_"),_scriptName="",scriptDirectory="";function locateFile(A){if(Module.locateFile)return Module.locateFile(A,scriptDirectory);return scriptDirectory+A}Q(locateFile,"locateFile");var readAsync,readBinary;if(ENVIRONMENT_IS_NODE){var fs=require("fs");if(_scriptName.startsWith("file:"))scriptDirectory=require("path").dirname(require("url").fileURLToPath(_scriptName))+"/";if(readBinary=Q((A)=>{A=isFileURI(A)?new URL(A):A;var n=fs.readFileSync(A);return n},"readBinary"),readAsync=Q(async(A,n=!0)=>{A=isFileURI(A)?new URL(A):A;var I=fs.readFileSync(A,n?void 0:"utf8");return I},"readAsync"),process.argv.length>1)thisProgram=process.argv[1].replace(/\\/g,"/");arguments_=process.argv.slice(2),quit_=Q((A,n)=>{throw process.exitCode=A,n},"quit_")}else if(ENVIRONMENT_IS_WEB||ENVIRONMENT_IS_WORKER){try{scriptDirectory=new URL(".",_scriptName).href}catch{}{if(ENVIRONMENT_IS_WORKER)readBinary=Q((A)=>{var n=new XMLHttpRequest;return n.open("GET",A,!1),n.responseType="arraybuffer",n.send(null),new Uint8Array(n.response)},"readBinary");readAsync=Q(async(A)=>{if(isFileURI(A))return new Promise((I,e)=>{var C=new XMLHttpRequest;C.open("GET",A,!0),C.responseType="arraybuffer",C.onload=()=>{if(C.status==200||C.status==0&&C.response){I(C.response);return}e(C.status)},C.onerror=e,C.send(null)});var n=await fetch(A,{credentials:"same-origin"});if(n.ok)return n.arrayBuffer();throw Error(n.status+" : "+n.url)},"readAsync")}}var out=console.log.bind(console),err=console.error.bind(console),dynamicLibraries=[],wasmBinary,ABORT=!1,EXITSTATUS,isFileURI=Q((A)=>A.startsWith("file://"),"isFileURI"),readyPromiseResolve,readyPromiseReject,wasmMemory,HEAP8,HEAPU8,HEAP16,HEAPU16,HEAP32,HEAPU32,HEAPF32,HEAPF64,HEAP64,HEAPU64,HEAP_DATA_VIEW,runtimeInitialized=!1;function updateMemoryViews(){var A=wasmMemory.buffer;Module.HEAP8=HEAP8=new Int8Array(A),Module.HEAP16=HEAP16=new Int16Array(A),Module.HEAPU8=HEAPU8=new Uint8Array(A),Module.HEAPU16=HEAPU16=new Uint16Array(A),Module.HEAP32=HEAP32=new Int32Array(A),Module.HEAPU32=HEAPU32=new Uint32Array(A),Module.HEAPF32=HEAPF32=new Float32Array(A),Module.HEAPF64=HEAPF64=new Float64Array(A),Module.HEAP64=HEAP64=new BigInt64Array(A),Module.HEAPU64=HEAPU64=new BigUint64Array(A),Module.HEAP_DATA_VIEW=HEAP_DATA_VIEW=new DataView(A),LE_HEAP_UPDATE()}Q(updateMemoryViews,"updateMemoryViews");function initMemory(){if(Module.wasmMemory)wasmMemory=Module.wasmMemory;else{var A=Module.INITIAL_MEMORY||33554432;wasmMemory=new WebAssembly.Memory({initial:A/65536,maximum:32768})}updateMemoryViews()}Q(initMemory,"initMemory");var __RELOC_FUNCS__=[];function preRun(){if(Module.preRun){if(typeof Module.preRun=="function")Module.preRun=[Module.preRun];while(Module.preRun.length)addOnPreRun(Module.preRun.shift())}callRuntimeCallbacks(onPreRuns)}Q(preRun,"preRun");function initRuntime(){runtimeInitialized=!0,callRuntimeCallbacks(__RELOC_FUNCS__),wasmExports.__wasm_call_ctors(),callRuntimeCallbacks(onPostCtors)}Q(initRuntime,"initRuntime");function preMain(){}Q(preMain,"preMain");function postRun(){if(Module.postRun){if(typeof Module.postRun=="function")Module.postRun=[Module.postRun];while(Module.postRun.length)addOnPostRun(Module.postRun.shift())}callRuntimeCallbacks(onPostRuns)}Q(postRun,"postRun");function abort(A){Module.onAbort?.(A),A="Aborted("+A+")",err(A),ABORT=!0,A+=". Build with -sASSERTIONS for more info.";var n=new WebAssembly.RuntimeError(A);throw readyPromiseReject?.(n),n}Q(abort,"abort");var wasmBinaryFile;function findWasmBinary(){if(Module.locateFile)return locateFile("web-tree-sitter.wasm");return new URL("web-tree-sitter.wasm","").href}Q(findWasmBinary,"findWasmBinary");function getBinarySync(A){if(A==wasmBinaryFile&&wasmBinary)return new Uint8Array(wasmBinary);if(readBinary)return readBinary(A);throw"both async and sync fetching of the wasm failed"}Q(getBinarySync,"getBinarySync");async function getWasmBinary(A){if(!wasmBinary)try{var n=await readAsync(A);return new Uint8Array(n)}catch{}return getBinarySync(A)}Q(getWasmBinary,"getWasmBinary");async function instantiateArrayBuffer(A,n){try{var I=await getWasmBinary(A),e=await WebAssembly.instantiate(I,n);return e}catch(C){err(`failed to asynchronously prepare wasm: ${C}`),abort(C)}}Q(instantiateArrayBuffer,"instantiateArrayBuffer");async function instantiateAsync(A,n,I){if(!A&&!isFileURI(n)&&!ENVIRONMENT_IS_NODE)try{var e=fetch(n,{credentials:"same-origin"}),C=await WebAssembly.instantiateStreaming(e,I);return C}catch(t){err(`wasm streaming compile failed: ${t}`),err("falling back to ArrayBuffer instantiation")}return instantiateArrayBuffer(n,I)}Q(instantiateAsync,"instantiateAsync");function getWasmImports(){return{env:wasmImports,wasi_snapshot_preview1:wasmImports,"GOT.mem":new Proxy(wasmImports,GOTHandler),"GOT.func":new Proxy(wasmImports,GOTHandler)}}Q(getWasmImports,"getWasmImports");async function createWasm(){function A(t,B){wasmExports=t.exports,wasmExports=relocateExports(wasmExports,1024);var E=getDylinkMetadata(B);if(E.neededDynlibs)dynamicLibraries=E.neededDynlibs.concat(dynamicLibraries);return mergeLibSymbols(wasmExports,"main"),LDSO.init(),loadDylibs(),__RELOC_FUNCS__.push(wasmExports.__wasm_apply_data_relocs),assignWasmExports(wasmExports),wasmExports}Q(A,"receiveInstance");function n(t){return A(t.instance,t.module)}Q(n,"receiveInstantiationResult");var I=getWasmImports();if(Module.instantiateWasm)return new Promise((t,B)=>{Module.instantiateWasm(I,(E,o)=>{t(A(E,o))})});wasmBinaryFile??=findWasmBinary();var e=await instantiateAsync(wasmBinary,wasmBinaryFile,I),C=n(e);return C}Q(createWasm,"createWasm");class ExitStatus{static{Q(this,"ExitStatus")}name="ExitStatus";constructor(A){this.message=`Program terminated with exit(${A})`,this.status=A}}var GOT={},currentModuleWeakSymbols=new Set([]),GOTHandler={get(A,n){var I=GOT[n];if(!I)I=GOT[n]=new WebAssembly.Global({value:"i32",mutable:!0});if(!currentModuleWeakSymbols.has(n))I.required=!0;return I}},LE_ATOMICS_NATIVE_BYTE_ORDER=[],LE_HEAP_LOAD_F32=Q((A)=>HEAP_DATA_VIEW.getFloat32(A,!0),"LE_HEAP_LOAD_F32"),LE_HEAP_LOAD_F64=Q((A)=>HEAP_DATA_VIEW.getFloat64(A,!0),"LE_HEAP_LOAD_F64"),LE_HEAP_LOAD_I16=Q((A)=>HEAP_DATA_VIEW.getInt16(A,!0),"LE_HEAP_LOAD_I16"),LE_HEAP_LOAD_I32=Q((A)=>HEAP_DATA_VIEW.getInt32(A,!0),"LE_HEAP_LOAD_I32"),LE_HEAP_LOAD_I64=Q((A)=>HEAP_DATA_VIEW.getBigInt64(A,!0),"LE_HEAP_LOAD_I64"),LE_HEAP_LOAD_U32=Q((A)=>HEAP_DATA_VIEW.getUint32(A,!0),"LE_HEAP_LOAD_U32"),LE_HEAP_STORE_F32=Q((A,n)=>HEAP_DATA_VIEW.setFloat32(A,n,!0),"LE_HEAP_STORE_F32"),LE_HEAP_STORE_F64=Q((A,n)=>HEAP_DATA_VIEW.setFloat64(A,n,!0),"LE_HEAP_STORE_F64"),LE_HEAP_STORE_I16=Q((A,n)=>HEAP_DATA_VIEW.setInt16(A,n,!0),"LE_HEAP_STORE_I16"),LE_HEAP_STORE_I32=Q((A,n)=>HEAP_DATA_VIEW.setInt32(A,n,!0),"LE_HEAP_STORE_I32"),LE_HEAP_STORE_I64=Q((A,n)=>HEAP_DATA_VIEW.setBigInt64(A,n,!0),"LE_HEAP_STORE_I64"),LE_HEAP_STORE_U32=Q((A,n)=>HEAP_DATA_VIEW.setUint32(A,n,!0),"LE_HEAP_STORE_U32"),callRuntimeCallbacks=Q((A)=>{while(A.length>0)A.shift()(Module)},"callRuntimeCallbacks"),onPostRuns=[],addOnPostRun=Q((A)=>onPostRuns.push(A),"addOnPostRun"),onPreRuns=[],addOnPreRun=Q((A)=>onPreRuns.push(A),"addOnPreRun"),UTF8Decoder=typeof TextDecoder<"u"?new TextDecoder:void 0,findStringEnd=Q((A,n,I,e)=>{var C=n+I;if(e)return C;while(A[n]&&!(n>=C))++n;return n},"findStringEnd"),UTF8ArrayToString=Q((A,n=0,I,e)=>{var C=findStringEnd(A,n,I,e);if(C-n>16&&A.buffer&&UTF8Decoder)return UTF8Decoder.decode(A.subarray(n,C));var t="";while(n<C){var B=A[n++];if(!(B&128)){t+=String.fromCharCode(B);continue}var E=A[n++]&63;if((B&224)==192){t+=String.fromCharCode((B&31)<<6|E);continue}var o=A[n++]&63;if((B&240)==224)B=(B&15)<<12|E<<6|o;else B=(B&7)<<18|E<<12|o<<6|A[n++]&63;if(B<65536)t+=String.fromCharCode(B);else{var s=B-65536;t+=String.fromCharCode(55296|s>>10,56320|s&1023)}}return t},"UTF8ArrayToString"),getDylinkMetadata=Q((A)=>{var n=0,I=0;function e(){return A[n++]}Q(e,"getU8");function C(){var U=0,T=1;while(!0){var dA=A[n++];if(U+=(dA&127)*T,T*=128,!(dA&128))break}return U}Q(C,"getLEB");function t(){var U=C();return n+=U,UTF8ArrayToString(A,n-U,U)}Q(t,"getString");function B(){var U=C(),T=[];while(U--)T.push(t());return T}Q(B,"getStringList");function E(U,T){if(U)throw Error(T)}if(Q(E,"failIf"),A instanceof WebAssembly.Module){var o=WebAssembly.Module.customSections(A,"dylink.0");E(o.length===0,"need dylink section"),A=new Uint8Array(o[0]),I=A.length}else{var s=new Uint32Array(new Uint8Array(A.subarray(0,24)).buffer),d=s[0]==1836278016||s[0]==6386541;E(!d,"need to see wasm magic number"),E(A[8]!==0,"need the dylink section to be first"),n=9;var l=C();I=n+l;var c=t();E(c!=="dylink.0")}var y={neededDynlibs:[],tlsExports:new Set,weakImports:new Set,runtimePaths:[]},N=1,L=2,_=3,f=4,w=5,p=256,m=3,b=1;while(n<I){var k=e(),R=C();if(k===N)y.memorySize=C(),y.memoryAlign=C(),y.tableSize=C(),y.tableAlign=C();else if(k===L)y.neededDynlibs=B();else if(k===_){var H=C();while(H--){var x=t(),O=C();if(O&p)y.tlsExports.add(x)}}else if(k===f){var H=C();while(H--){var rn=t(),x=t(),O=C();if((O&m)==b)y.weakImports.add(x)}}else if(k===w)y.runtimePaths=B();else n+=R}return y},"getDylinkMetadata");function getValue(A,n="i8"){if(n.endsWith("*"))n="*";switch(n){case"i1":return HEAP8[A];case"i8":return HEAP8[A];case"i16":return LE_HEAP_LOAD_I16((A>>1)*2);case"i32":return LE_HEAP_LOAD_I32((A>>2)*4);case"i64":return LE_HEAP_LOAD_I64((A>>3)*8);case"float":return LE_HEAP_LOAD_F32((A>>2)*4);case"double":return LE_HEAP_LOAD_F64((A>>3)*8);case"*":return LE_HEAP_LOAD_U32((A>>2)*4);default:abort(`invalid type for getValue: ${n}`)}}Q(getValue,"getValue");var newDSO=Q((A,n,I)=>{var e={refcount:1/0,name:A,exports:I,global:!0};if(LDSO.loadedLibsByName[A]=e,n!=null)LDSO.loadedLibsByHandle[n]=e;return e},"newDSO"),LDSO={loadedLibsByName:{},loadedLibsByHandle:{},init(){newDSO("__main__",0,wasmImports)}},___heap_base=82320,alignMemory=Q((A,n)=>Math.ceil(A/n)*n,"alignMemory"),getMemory=Q((A)=>{if(runtimeInitialized)return _calloc(A,1);var n=___heap_base,I=n+alignMemory(A,16);return ___heap_base=I,GOT.__heap_base.value=I,n},"getMemory"),isInternalSym=Q((A)=>["__cpp_exception","__c_longjmp","__wasm_apply_data_relocs","__dso_handle","__tls_size","__tls_align","__set_stack_limits","_emscripten_tls_init","__wasm_init_tls","__wasm_call_ctors","__start_em_asm","__stop_em_asm","__start_em_js","__stop_em_js"].includes(A)||A.startsWith("__em_js__"),"isInternalSym"),uleb128EncodeWithLen=Q((A)=>{let n=A.length;return[n%128|128,n>>7,...A]},"uleb128EncodeWithLen"),wasmTypeCodes={i:127,p:127,j:126,f:125,d:124,e:111},generateTypePack=Q((A)=>uleb128EncodeWithLen(Array.from(A,(n)=>{var I=wasmTypeCodes[n];return I})),"generateTypePack"),convertJsFunctionToWasm=Q((A,n)=>{var I=Uint8Array.of(0,97,115,109,1,0,0,0,1,...uleb128EncodeWithLen([1,96,...generateTypePack(n.slice(1)),...generateTypePack(n[0]==="v"?"":n[0])]),2,7,1,1,101,1,102,0,0,7,5,1,1,102,0,0),e=new WebAssembly.Module(I),C=new WebAssembly.Instance(e,{e:{f:A}}),t=C.exports.f;return t},"convertJsFunctionToWasm"),wasmTableMirror=[],wasmTable=new WebAssembly.Table({initial:31,element:"anyfunc"}),getWasmTableEntry=Q((A)=>{var n=wasmTableMirror[A];if(!n)wasmTableMirror[A]=n=wasmTable.get(A);return n},"getWasmTableEntry"),updateTableMap=Q((A,n)=>{if(functionsInTableMap)for(var I=A;I<A+n;I++){var e=getWasmTableEntry(I);if(e)functionsInTableMap.set(e,I)}},"updateTableMap"),functionsInTableMap,getFunctionAddress=Q((A)=>{if(!functionsInTableMap)functionsInTableMap=new WeakMap,updateTableMap(0,wasmTable.length);return functionsInTableMap.get(A)||0},"getFunctionAddress"),freeTableIndexes=[],getEmptyTableSlot=Q(()=>{if(freeTableIndexes.length)return freeTableIndexes.pop();return wasmTable.grow(1)},"getEmptyTableSlot"),setWasmTableEntry=Q((A,n)=>{wasmTable.set(A,n),wasmTableMirror[A]=wasmTable.get(A)},"setWasmTableEntry"),addFunction=Q((A,n)=>{var I=getFunctionAddress(A);if(I)return I;var e=getEmptyTableSlot();try{setWasmTableEntry(e,A)}catch(t){if(!(t instanceof TypeError))throw t;var C=convertJsFunctionToWasm(A,n);setWasmTableEntry(e,C)}return functionsInTableMap.set(A,e),e},"addFunction"),updateGOT=Q((A,n)=>{for(var I in A){if(isInternalSym(I))continue;var e=A[I];if(GOT[I]||=new WebAssembly.Global({value:"i32",mutable:!0}),n||GOT[I].value==0)if(typeof e=="function")GOT[I].value=addFunction(e);else if(typeof e=="number")GOT[I].value=e;else err(`unhandled export type for '${I}': ${typeof e}`)}},"updateGOT"),relocateExports=Q((A,n,I)=>{var e={};for(var C in A){var t=A[C];if(typeof t=="object")t=t.value;if(typeof t=="number")t+=n;e[C]=t}return updateGOT(e,I),e},"relocateExports"),isSymbolDefined=Q((A)=>{var n=wasmImports[A];if(!n||n.stub)return!1;return!0},"isSymbolDefined"),dynCall=Q((A,n,I=[],e=!1)=>{var C=getWasmTableEntry(n),t=C(...I);function B(E){return E}return Q(B,"convert"),B(t)},"dynCall"),stackSave=Q(()=>_emscripten_stack_get_current(),"stackSave"),stackRestore=Q((A)=>__emscripten_stack_restore(A),"stackRestore"),createInvokeFunction=Q((A)=>(n,...I)=>{var e=stackSave();try{return dynCall(A,n,I)}catch(C){if(stackRestore(e),C!==C+0)throw C;if(_setThrew(1,0),A[0]=="j")return 0n}},"createInvokeFunction"),resolveGlobalSymbol=Q((A,n=!1)=>{var I;if(isSymbolDefined(A))I=wasmImports[A];else if(A.startsWith("invoke_"))I=wasmImports[A]=createInvokeFunction(A.split("_")[1]);return{sym:I,name:A}},"resolveGlobalSymbol"),onPostCtors=[],addOnPostCtor=Q((A)=>onPostCtors.push(A),"addOnPostCtor"),UTF8ToString=Q((A,n,I)=>A?UTF8ArrayToString(HEAPU8,A,n,I):"","UTF8ToString"),loadWebAssemblyModule=Q((binary,flags,libName,localScope,handle)=>{var metadata=getDylinkMetadata(binary);function loadModule(){var memAlign=Math.pow(2,metadata.memoryAlign),memoryBase=metadata.memorySize?alignMemory(getMemory(metadata.memorySize+memAlign),memAlign):0,tableBase=metadata.tableSize?wasmTable.length:0;if(handle)HEAP8[handle+8]=1,LE_HEAP_STORE_U32((handle+12>>2)*4,memoryBase),LE_HEAP_STORE_I32((handle+16>>2)*4,metadata.memorySize),LE_HEAP_STORE_U32((handle+20>>2)*4,tableBase),LE_HEAP_STORE_I32((handle+24>>2)*4,metadata.tableSize);if(metadata.tableSize)wasmTable.grow(metadata.tableSize);var moduleExports;function resolveSymbol(A){var n=resolveGlobalSymbol(A).sym;if(!n&&localScope)n=localScope[A];if(!n)n=moduleExports[A];return n}Q(resolveSymbol,"resolveSymbol");var proxyHandler={get(A,n){switch(n){case"__memory_base":return memoryBase;case"__table_base":return tableBase}if(n in wasmImports&&!wasmImports[n].stub){var I=wasmImports[n];return I}if(!(n in A)){var e;A[n]=(...C)=>(e||=resolveSymbol(n),e(...C))}return A[n]}},proxy=new Proxy({},proxyHandler);currentModuleWeakSymbols=metadata.weakImports;var info={"GOT.mem":new Proxy({},GOTHandler),"GOT.func":new Proxy({},GOTHandler),env:proxy,wasi_snapshot_preview1:proxy};function postInstantiation(module,instance){if(updateTableMap(tableBase,metadata.tableSize),moduleExports=relocateExports(instance.exports,memoryBase),!flags.allowUndefined)reportUndefinedSymbols();function addEmAsm(addr,body){var args=[],arity=0;for(;arity<16;arity++)if(body.indexOf("$"+arity)!=-1)args.push("$"+arity);else break;args=args.join(",");var func=`(${args}) => { ${body} };`;ASM_CONSTS[start]=eval(func)}if(Q(addEmAsm,"addEmAsm"),"__start_em_asm"in moduleExports){var start=moduleExports.__start_em_asm,stop=moduleExports.__stop_em_asm;while(start<stop){var jsString=UTF8ToString(start);addEmAsm(start,jsString),start=HEAPU8.indexOf(0,start)+1}}function addEmJs(name,cSig,body){var jsArgs=[];if(cSig=cSig.slice(1,-1),cSig!="void"){cSig=cSig.split(",");for(var i in cSig){var jsArg=cSig[i].split(" ").pop();jsArgs.push(jsArg.replace("*",""))}}var func=`(${jsArgs}) => ${body};`;moduleExports[name]=eval(func)}Q(addEmJs,"addEmJs");for(var name in moduleExports)if(name.startsWith("__em_js__")){var start=moduleExports[name],jsString=UTF8ToString(start),parts=jsString.split("<::>");addEmJs(name.replace("__em_js__",""),parts[0],parts[1]),delete moduleExports[name]}var applyRelocs=moduleExports.__wasm_apply_data_relocs;if(applyRelocs)if(runtimeInitialized)applyRelocs();else __RELOC_FUNCS__.push(applyRelocs);var init=moduleExports.__wasm_call_ctors;if(init)if(runtimeInitialized)init();else addOnPostCtor(init);return moduleExports}if(Q(postInstantiation,"postInstantiation"),flags.loadAsync)return(async()=>{var A;if(binary instanceof WebAssembly.Module)A=new WebAssembly.Instance(binary,info);else({module:binary,instance:A}=await WebAssembly.instantiate(binary,info));return postInstantiation(binary,A)})();var module=binary instanceof WebAssembly.Module?binary:new WebAssembly.Module(binary),instance=new WebAssembly.Instance(module,info);return postInstantiation(module,instance)}if(Q(loadModule,"loadModule"),flags={...flags,rpath:{parentLibPath:libName,paths:metadata.runtimePaths}},flags.loadAsync)return metadata.neededDynlibs.reduce((A,n)=>A.then(()=>loadDynamicLibrary(n,flags,localScope)),Promise.resolve()).then(loadModule);return metadata.neededDynlibs.forEach((A)=>loadDynamicLibrary(A,flags,localScope)),loadModule()},"loadWebAssemblyModule"),mergeLibSymbols=Q((A,n)=>{for(var[I,e]of Object.entries(A)){let C=Q((B)=>{if(!isSymbolDefined(B))wasmImports[B]=e},"setImport");C(I);let t="__main_argc_argv";if(I=="main")C(t);if(I==t)C("main")}},"mergeLibSymbols"),asyncLoad=Q(async(A)=>{var n=await readAsync(A);return new Uint8Array(n)},"asyncLoad");function loadDynamicLibrary(A,n={global:!0,nodelete:!0},I,e){var C=LDSO.loadedLibsByName[A];if(C){if(!n.global){if(I)Object.assign(I,C.exports)}else if(!C.global)C.global=!0,mergeLibSymbols(C.exports,A);if(n.nodelete&&C.refcount!==1/0)C.refcount=1/0;if(C.refcount++,e)LDSO.loadedLibsByHandle[e]=C;return n.loadAsync?Promise.resolve(!0):!0}C=newDSO(A,e,"loading"),C.refcount=n.nodelete?1/0:1,C.global=n.global;function t(){if(e){var o=LE_HEAP_LOAD_U32((e+28>>2)*4),s=LE_HEAP_LOAD_U32((e+32>>2)*4);if(o&&s){var d=HEAP8.slice(o,o+s);return n.loadAsync?Promise.resolve(d):d}}var l=locateFile(A);if(n.loadAsync)return asyncLoad(l);if(!readBinary)throw Error(`${l}: file not found, and synchronous loading of external files is not available`);return readBinary(l)}Q(t,"loadLibData");function B(){if(n.loadAsync)return t().then((o)=>loadWebAssemblyModule(o,n,A,I,e));return loadWebAssemblyModule(t(),n,A,I,e)}Q(B,"getExports");function E(o){if(C.global)mergeLibSymbols(o,A);else if(I)Object.assign(I,o);C.exports=o}if(Q(E,"moduleLoaded"),n.loadAsync)return B().then((o)=>(E(o),!0));return E(B()),!0}Q(loadDynamicLibrary,"loadDynamicLibrary");var reportUndefinedSymbols=Q(()=>{for(var[A,n]of Object.entries(GOT))if(n.value==0){var I=resolveGlobalSymbol(A,!0).sym;if(!I&&!n.required)continue;if(typeof I=="function")n.value=addFunction(I,I.sig);else if(typeof I=="number")n.value=I;else throw Error(`bad export type for '${A}': ${typeof I}`)}},"reportUndefinedSymbols"),runDependencies=0,dependenciesFulfilled=null,removeRunDependency=Q((A)=>{if(runDependencies--,Module.monitorRunDependencies?.(runDependencies),runDependencies==0){if(dependenciesFulfilled){var n=dependenciesFulfilled;dependenciesFulfilled=null,n()}}},"removeRunDependency"),addRunDependency=Q((A)=>{runDependencies++,Module.monitorRunDependencies?.(runDependencies)},"addRunDependency"),loadDylibs=Q(async()=>{if(!dynamicLibraries.length){reportUndefinedSymbols();return}addRunDependency("loadDylibs");for(var A of dynamicLibraries)await loadDynamicLibrary(A,{loadAsync:!0,global:!0,nodelete:!0,allowUndefined:!0});reportUndefinedSymbols(),removeRunDependency("loadDylibs")},"loadDylibs"),noExitRuntime=!0;function setValue(A,n,I="i8"){if(I.endsWith("*"))I="*";switch(I){case"i1":HEAP8[A]=n;break;case"i8":HEAP8[A]=n;break;case"i16":LE_HEAP_STORE_I16((A>>1)*2,n);break;case"i32":LE_HEAP_STORE_I32((A>>2)*4,n);break;case"i64":LE_HEAP_STORE_I64((A>>3)*8,BigInt(n));break;case"float":LE_HEAP_STORE_F32((A>>2)*4,n);break;case"double":LE_HEAP_STORE_F64((A>>3)*8,n);break;case"*":LE_HEAP_STORE_U32((A>>2)*4,n);break;default:abort(`invalid type for setValue: ${I}`)}}Q(setValue,"setValue");var ___memory_base=new WebAssembly.Global({value:"i32",mutable:!1},1024),___stack_high=82320,___stack_low=16784,___stack_pointer=new WebAssembly.Global({value:"i32",mutable:!0},82320),___table_base=new WebAssembly.Global({value:"i32",mutable:!1},1),__abort_js=Q(()=>abort(""),"__abort_js");__abort_js.sig="v";var getHeapMax=Q(()=>2147483648,"getHeapMax"),growMemory=Q((A)=>{var n=wasmMemory.buffer.byteLength,I=(A-n+65535)/65536|0;try{return wasmMemory.grow(I),updateMemoryViews(),1}catch(e){}},"growMemory"),_emscripten_resize_heap=Q((A)=>{var n=HEAPU8.length;A>>>=0;var I=getHeapMax();if(A>I)return!1;for(var e=1;e<=4;e*=2){var C=n*(1+0.2/e);C=Math.min(C,A+100663296);var t=Math.min(I,alignMemory(Math.max(A,C),65536)),B=growMemory(t);if(B)return!0}return!1},"_emscripten_resize_heap");_emscripten_resize_heap.sig="ip";var _fd_close=Q((A)=>52,"_fd_close");_fd_close.sig="ii";var INT53_MAX=9007199254740992,INT53_MIN=-9007199254740992,bigintToI53Checked=Q((A)=>A<INT53_MIN||A>INT53_MAX?NaN:Number(A),"bigintToI53Checked");function _fd_seek(A,n,I,e){return n=bigintToI53Checked(n),70}Q(_fd_seek,"_fd_seek"),_fd_seek.sig="iijip";var printCharBuffers=[null,[],[]],printChar=Q((A,n)=>{var I=printCharBuffers[A];if(n===0||n===10)(A===1?out:err)(UTF8ArrayToString(I)),I.length=0;else I.push(n)},"printChar"),_fd_write=Q((A,n,I,e)=>{var C=0;for(var t=0;t<I;t++){var B=LE_HEAP_LOAD_U32((n>>2)*4),E=LE_HEAP_LOAD_U32((n+4>>2)*4);n+=8;for(var o=0;o<E;o++)printChar(A,HEAPU8[B+o]);C+=E}return LE_HEAP_STORE_U32((e>>2)*4,C),0},"_fd_write");_fd_write.sig="iippp";function _tree_sitter_log_callback(A,n){if(Module.currentLogCallback){let I=UTF8ToString(n);Module.currentLogCallback(I,A!==0)}}Q(_tree_sitter_log_callback,"_tree_sitter_log_callback");function _tree_sitter_parse_callback(A,n,I,e,C){let B=Module.currentParseCallback(n,{row:I,column:e});if(typeof B==="string")setValue(C,B.length,"i32"),stringToUTF16(B,A,10240);else setValue(C,0,"i32")}Q(_tree_sitter_parse_callback,"_tree_sitter_parse_callback");function _tree_sitter_progress_callback(A,n){if(Module.currentProgressCallback)return Module.currentProgressCallback({currentOffset:A,hasError:n});return!1}Q(_tree_sitter_progress_callback,"_tree_sitter_progress_callback");function _tree_sitter_query_progress_callback(A){if(Module.currentQueryProgressCallback)return Module.currentQueryProgressCallback({currentOffset:A});return!1}Q(_tree_sitter_query_progress_callback,"_tree_sitter_query_progress_callback");var runtimeKeepaliveCounter=0,keepRuntimeAlive=Q(()=>noExitRuntime||runtimeKeepaliveCounter>0,"keepRuntimeAlive"),_proc_exit=Q((A)=>{if(EXITSTATUS=A,!keepRuntimeAlive())Module.onExit?.(A),ABORT=!0;quit_(A,new ExitStatus(A))},"_proc_exit");_proc_exit.sig="vi";var exitJS=Q((A,n)=>{EXITSTATUS=A,_proc_exit(A)},"exitJS"),handleException=Q((A)=>{if(A instanceof ExitStatus||A=="unwind")return EXITSTATUS;quit_(1,A)},"handleException"),lengthBytesUTF8=Q((A)=>{var n=0;for(var I=0;I<A.length;++I){var e=A.charCodeAt(I);if(e<=127)n++;else if(e<=2047)n+=2;else if(e>=55296&&e<=57343)n+=4,++I;else n+=3}return n},"lengthBytesUTF8"),stringToUTF8Array=Q((A,n,I,e)=>{if(!(e>0))return 0;var C=I,t=I+e-1;for(var B=0;B<A.length;++B){var E=A.codePointAt(B);if(E<=127){if(I>=t)break;n[I++]=E}else if(E<=2047){if(I+1>=t)break;n[I++]=192|E>>6,n[I++]=128|E&63}else if(E<=65535){if(I+2>=t)break;n[I++]=224|E>>12,n[I++]=128|E>>6&63,n[I++]=128|E&63}else{if(I+3>=t)break;n[I++]=240|E>>18,n[I++]=128|E>>12&63,n[I++]=128|E>>6&63,n[I++]=128|E&63,B++}}return n[I]=0,I-C},"stringToUTF8Array"),stringToUTF8=Q((A,n,I)=>stringToUTF8Array(A,HEAPU8,n,I),"stringToUTF8"),stackAlloc=Q((A)=>__emscripten_stack_alloc(A),"stackAlloc"),stringToUTF8OnStack=Q((A)=>{var n=lengthBytesUTF8(A)+1,I=stackAlloc(n);return stringToUTF8(A,I,n),I},"stringToUTF8OnStack"),AsciiToString=Q((A)=>{var n="";while(!0){var I=HEAPU8[A++];if(!I)return n;n+=String.fromCharCode(I)}},"AsciiToString"),stringToUTF16=Q((A,n,I)=>{if(I??=2147483647,I<2)return 0;I-=2;var e=n,C=I<A.length*2?I/2:A.length;for(var t=0;t<C;++t){var B=A.charCodeAt(t);LE_HEAP_STORE_I16((n>>1)*2,B),n+=2}return LE_HEAP_STORE_I16((n>>1)*2,0),n-e},"stringToUTF16");LE_ATOMICS_NATIVE_BYTE_ORDER=new Int8Array(new Int16Array([1]).buffer)[0]===1?[(A)=>A,(A)=>A,void 0,(A)=>A]:[(A)=>A,(A)=>((A&65280)<<8|(A&255)<<24)>>16,void 0,(A)=>A>>24&255|A>>8&65280|(A&65280)<<8|(A&255)<<24];function LE_HEAP_UPDATE(){HEAPU16.unsigned=(A)=>A&65535,HEAPU32.unsigned=(A)=>A>>>0}Q(LE_HEAP_UPDATE,"LE_HEAP_UPDATE");{if(initMemory(),Module.noExitRuntime)noExitRuntime=Module.noExitRuntime;if(Module.print)out=Module.print;if(Module.printErr)err=Module.printErr;if(Module.dynamicLibraries)dynamicLibraries=Module.dynamicLibraries;if(Module.wasmBinary)wasmBinary=Module.wasmBinary;if(Module.arguments)arguments_=Module.arguments;if(Module.thisProgram)thisProgram=Module.thisProgram;if(Module.preInit){if(typeof Module.preInit=="function")Module.preInit=[Module.preInit];while(Module.preInit.length>0)Module.preInit.shift()()}}Module.setValue=setValue,Module.getValue=getValue,Module.UTF8ToString=UTF8ToString,Module.stringToUTF8=stringToUTF8,Module.lengthBytesUTF8=lengthBytesUTF8,Module.AsciiToString=AsciiToString,Module.stringToUTF16=stringToUTF16,Module.loadWebAssemblyModule=loadWebAssemblyModule,Module.LE_HEAP_STORE_I64=LE_HEAP_STORE_I64;var ASM_CONSTS={},_malloc,_calloc,_realloc,_free,_ts_range_edit,_memcmp,_ts_language_symbol_count,_ts_language_state_count,_ts_language_abi_version,_ts_language_name,_ts_language_field_count,_ts_language_next_state,_ts_language_symbol_name,_ts_language_symbol_for_name,_strncmp,_strlen,_ts_language_symbol_type,_ts_language_field_name_for_id,_ts_lookahead_iterator_new,_ts_lookahead_iterator_delete,_ts_lookahead_iterator_reset_state,_ts_lookahead_iterator_reset,_ts_lookahead_iterator_next,_ts_lookahead_iterator_current_symbol,_ts_point_edit,_ts_parser_delete,_ts_parser_reset,_ts_parser_set_language,_ts_parser_set_included_ranges,_ts_query_new,_ts_query_delete,_iswspace,_iswalnum,_ts_query_copy,_ts_query_pattern_count,_ts_query_capture_count,_ts_query_string_count,_ts_query_capture_name_for_id,_ts_query_capture_quantifier_for_id,_ts_query_string_value_for_id,_ts_query_predicates_for_pattern,_ts_query_start_byte_for_pattern,_ts_query_end_byte_for_pattern,_ts_query_is_pattern_rooted,_ts_query_is_pattern_non_local,_ts_query_is_pattern_guaranteed_at_step,_ts_query_disable_capture,_ts_query_disable_pattern,_ts_tree_copy,_ts_tree_delete,_ts_init,_ts_parser_new_wasm,_ts_parser_enable_logger_wasm,_ts_parser_parse_wasm,_ts_parser_included_ranges_wasm,_ts_language_type_is_named_wasm,_ts_language_type_is_visible_wasm,_ts_language_metadata_wasm,_ts_language_supertypes_wasm,_ts_language_subtypes_wasm,_ts_tree_root_node_wasm,_ts_tree_root_node_with_offset_wasm,_ts_tree_edit_wasm,_ts_tree_included_ranges_wasm,_ts_tree_get_changed_ranges_wasm,_ts_tree_cursor_new_wasm,_ts_tree_cursor_copy_wasm,_ts_tree_cursor_delete_wasm,_ts_tree_cursor_reset_wasm,_ts_tree_cursor_reset_to_wasm,_ts_tree_cursor_goto_first_child_wasm,_ts_tree_cursor_goto_last_child_wasm,_ts_tree_cursor_goto_first_child_for_index_wasm,_ts_tree_cursor_goto_first_child_for_position_wasm,_ts_tree_cursor_goto_next_sibling_wasm,_ts_tree_cursor_goto_previous_sibling_wasm,_ts_tree_cursor_goto_descendant_wasm,_ts_tree_cursor_goto_parent_wasm,_ts_tree_cursor_current_node_type_id_wasm,_ts_tree_cursor_current_node_state_id_wasm,_ts_tree_cursor_current_node_is_named_wasm,_ts_tree_cursor_current_node_is_missing_wasm,_ts_tree_cursor_current_node_id_wasm,_ts_tree_cursor_start_position_wasm,_ts_tree_cursor_end_position_wasm,_ts_tree_cursor_start_index_wasm,_ts_tree_cursor_end_index_wasm,_ts_tree_cursor_current_field_id_wasm,_ts_tree_cursor_current_depth_wasm,_ts_tree_cursor_current_descendant_index_wasm,_ts_tree_cursor_current_node_wasm,_ts_node_symbol_wasm,_ts_node_field_name_for_child_wasm,_ts_node_field_name_for_named_child_wasm,_ts_node_children_by_field_id_wasm,_ts_node_first_child_for_byte_wasm,_ts_node_first_named_child_for_byte_wasm,_ts_node_grammar_symbol_wasm,_ts_node_child_count_wasm,_ts_node_named_child_count_wasm,_ts_node_child_wasm,_ts_node_named_child_wasm,_ts_node_child_by_field_id_wasm,_ts_node_next_sibling_wasm,_ts_node_prev_sibling_wasm,_ts_node_next_named_sibling_wasm,_ts_node_prev_named_sibling_wasm,_ts_node_descendant_count_wasm,_ts_node_parent_wasm,_ts_node_child_with_descendant_wasm,_ts_node_descendant_for_index_wasm,_ts_node_named_descendant_for_index_wasm,_ts_node_descendant_for_position_wasm,_ts_node_named_descendant_for_position_wasm,_ts_node_start_point_wasm,_ts_node_end_point_wasm,_ts_node_start_index_wasm,_ts_node_end_index_wasm,_ts_node_to_string_wasm,_ts_node_children_wasm,_ts_node_named_children_wasm,_ts_node_descendants_of_type_wasm,_ts_node_is_named_wasm,_ts_node_has_changes_wasm,_ts_node_has_error_wasm,_ts_node_is_error_wasm,_ts_node_is_missing_wasm,_ts_node_is_extra_wasm,_ts_node_parse_state_wasm,_ts_node_next_parse_state_wasm,_ts_query_matches_wasm,_ts_query_captures_wasm,_memset,_memcpy,_memmove,_iswalpha,_iswblank,_iswdigit,_iswlower,_iswpunct,_iswupper,_iswxdigit,_memchr,_strcmp,_strncat,_strncpy,_towlower,_towupper,_setThrew,__emscripten_stack_restore,__emscripten_stack_alloc,_emscripten_stack_get_current,___wasm_apply_data_relocs;function assignWasmExports(A){Module._malloc=_malloc=A.malloc,Module._calloc=_calloc=A.calloc,Module._realloc=_realloc=A.realloc,Module._free=_free=A.free,Module._ts_range_edit=_ts_range_edit=A.ts_range_edit,Module._memcmp=_memcmp=A.memcmp,Module._ts_language_symbol_count=_ts_language_symbol_count=A.ts_language_symbol_count,Module._ts_language_state_count=_ts_language_state_count=A.ts_language_state_count,Module._ts_language_abi_version=_ts_language_abi_version=A.ts_language_abi_version,Module._ts_language_name=_ts_language_name=A.ts_language_name,Module._ts_language_field_count=_ts_language_field_count=A.ts_language_field_count,Module._ts_language_next_state=_ts_language_next_state=A.ts_language_next_state,Module._ts_language_symbol_name=_ts_language_symbol_name=A.ts_language_symbol_name,Module._ts_language_symbol_for_name=_ts_language_symbol_for_name=A.ts_language_symbol_for_name,Module._strncmp=_strncmp=A.strncmp,Module._strlen=_strlen=A.strlen,Module._ts_language_symbol_type=_ts_language_symbol_type=A.ts_language_symbol_type,Module._ts_language_field_name_for_id=_ts_language_field_name_for_id=A.ts_language_field_name_for_id,Module._ts_lookahead_iterator_new=_ts_lookahead_iterator_new=A.ts_lookahead_iterator_new,Module._ts_lookahead_iterator_delete=_ts_lookahead_iterator_delete=A.ts_lookahead_iterator_delete,Module._ts_lookahead_iterator_reset_state=_ts_lookahead_iterator_reset_state=A.ts_lookahead_iterator_reset_state,Module._ts_lookahead_iterator_reset=_ts_lookahead_iterator_reset=A.ts_lookahead_iterator_reset,Module._ts_lookahead_iterator_next=_ts_lookahead_iterator_next=A.ts_lookahead_iterator_next,Module._ts_lookahead_iterator_current_symbol=_ts_lookahead_iterator_current_symbol=A.ts_lookahead_iterator_current_symbol,Module._ts_point_edit=_ts_point_edit=A.ts_point_edit,Module._ts_parser_delete=_ts_parser_delete=A.ts_parser_delete,Module._ts_parser_reset=_ts_parser_reset=A.ts_parser_reset,Module._ts_parser_set_language=_ts_parser_set_language=A.ts_parser_set_language,Module._ts_parser_set_included_ranges=_ts_parser_set_included_ranges=A.ts_parser_set_included_ranges,Module._ts_query_new=_ts_query_new=A.ts_query_new,Module._ts_query_delete=_ts_query_delete=A.ts_query_delete,Module._iswspace=_iswspace=A.iswspace,Module._iswalnum=_iswalnum=A.iswalnum,Module._ts_query_copy=_ts_query_copy=A.ts_query_copy,Module._ts_query_pattern_count=_ts_query_pattern_count=A.ts_query_pattern_count,Module._ts_query_capture_count=_ts_query_capture_count=A.ts_query_capture_count,Module._ts_query_string_count=_ts_query_string_count=A.ts_query_string_count,Module._ts_query_capture_name_for_id=_ts_query_capture_name_for_id=A.ts_query_capture_name_for_id,Module._ts_query_capture_quantifier_for_id=_ts_query_capture_quantifier_for_id=A.ts_query_capture_quantifier_for_id,Module._ts_query_string_value_for_id=_ts_query_string_value_for_id=A.ts_query_string_value_for_id,Module._ts_query_predicates_for_pattern=_ts_query_predicates_for_pattern=A.ts_query_predicates_for_pattern,Module._ts_query_start_byte_for_pattern=_ts_query_start_byte_for_pattern=A.ts_query_start_byte_for_pattern,Module._ts_query_end_byte_for_pattern=_ts_query_end_byte_for_pattern=A.ts_query_end_byte_for_pattern,Module._ts_query_is_pattern_rooted=_ts_query_is_pattern_rooted=A.ts_query_is_pattern_rooted,Module._ts_query_is_pattern_non_local=_ts_query_is_pattern_non_local=A.ts_query_is_pattern_non_local,Module._ts_query_is_pattern_guaranteed_at_step=_ts_query_is_pattern_guaranteed_at_step=A.ts_query_is_pattern_guaranteed_at_step,Module._ts_query_disable_capture=_ts_query_disable_capture=A.ts_query_disable_capture,Module._ts_query_disable_pattern=_ts_query_disable_pattern=A.ts_query_disable_pattern,Module._ts_tree_copy=_ts_tree_copy=A.ts_tree_copy,Module._ts_tree_delete=_ts_tree_delete=A.ts_tree_delete,Module._ts_init=_ts_init=A.ts_init,Module._ts_parser_new_wasm=_ts_parser_new_wasm=A.ts_parser_new_wasm,Module._ts_parser_enable_logger_wasm=_ts_parser_enable_logger_wasm=A.ts_parser_enable_logger_wasm,Module._ts_parser_parse_wasm=_ts_parser_parse_wasm=A.ts_parser_parse_wasm,Module._ts_parser_included_ranges_wasm=_ts_parser_included_ranges_wasm=A.ts_parser_included_ranges_wasm,Module._ts_language_type_is_named_wasm=_ts_language_type_is_named_wasm=A.ts_language_type_is_named_wasm,Module._ts_language_type_is_visible_wasm=_ts_language_type_is_visible_wasm=A.ts_language_type_is_visible_wasm,Module._ts_language_metadata_wasm=_ts_language_metadata_wasm=A.ts_language_metadata_wasm,Module._ts_language_supertypes_wasm=_ts_language_supertypes_wasm=A.ts_language_supertypes_wasm,Module._ts_language_subtypes_wasm=_ts_language_subtypes_wasm=A.ts_language_subtypes_wasm,Module._ts_tree_root_node_wasm=_ts_tree_root_node_wasm=A.ts_tree_root_node_wasm,Module._ts_tree_root_node_with_offset_wasm=_ts_tree_root_node_with_offset_wasm=A.ts_tree_root_node_with_offset_wasm,Module._ts_tree_edit_wasm=_ts_tree_edit_wasm=A.ts_tree_edit_wasm,Module._ts_tree_included_ranges_wasm=_ts_tree_included_ranges_wasm=A.ts_tree_included_ranges_wasm,Module._ts_tree_get_changed_ranges_wasm=_ts_tree_get_changed_ranges_wasm=A.ts_tree_get_changed_ranges_wasm,Module._ts_tree_cursor_new_wasm=_ts_tree_cursor_new_wasm=A.ts_tree_cursor_new_wasm,Module._ts_tree_cursor_copy_wasm=_ts_tree_cursor_copy_wasm=A.ts_tree_cursor_copy_wasm,Module._ts_tree_cursor_delete_wasm=_ts_tree_cursor_delete_wasm=A.ts_tree_cursor_delete_wasm,Module._ts_tree_cursor_reset_wasm=_ts_tree_cursor_reset_wasm=A.ts_tree_cursor_reset_wasm,Module._ts_tree_cursor_reset_to_wasm=_ts_tree_cursor_reset_to_wasm=A.ts_tree_cursor_reset_to_wasm,Module._ts_tree_cursor_goto_first_child_wasm=_ts_tree_cursor_goto_first_child_wasm=A.ts_tree_cursor_goto_first_child_wasm,Module._ts_tree_cursor_goto_last_child_wasm=_ts_tree_cursor_goto_last_child_wasm=A.ts_tree_cursor_goto_last_child_wasm,Module._ts_tree_cursor_goto_first_child_for_index_wasm=_ts_tree_cursor_goto_first_child_for_index_wasm=A.ts_tree_cursor_goto_first_child_for_index_wasm,Module._ts_tree_cursor_goto_first_child_for_position_wasm=_ts_tree_cursor_goto_first_child_for_position_wasm=A.ts_tree_cursor_goto_first_child_for_position_wasm,Module._ts_tree_cursor_goto_next_sibling_wasm=_ts_tree_cursor_goto_next_sibling_wasm=A.ts_tree_cursor_goto_next_sibling_wasm,Module._ts_tree_cursor_goto_previous_sibling_wasm=_ts_tree_cursor_goto_previous_sibling_wasm=A.ts_tree_cursor_goto_previous_sibling_wasm,Module._ts_tree_cursor_goto_descendant_wasm=_ts_tree_cursor_goto_descendant_wasm=A.ts_tree_cursor_goto_descendant_wasm,Module._ts_tree_cursor_goto_parent_wasm=_ts_tree_cursor_goto_parent_wasm=A.ts_tree_cursor_goto_parent_wasm,Module._ts_tree_cursor_current_node_type_id_wasm=_ts_tree_cursor_current_node_type_id_wasm=A.ts_tree_cursor_current_node_type_id_wasm,Module._ts_tree_cursor_current_node_state_id_wasm=_ts_tree_cursor_current_node_state_id_wasm=A.ts_tree_cursor_current_node_state_id_wasm,Module._ts_tree_cursor_current_node_is_named_wasm=_ts_tree_cursor_current_node_is_named_wasm=A.ts_tree_cursor_current_node_is_named_wasm,Module._ts_tree_cursor_current_node_is_missing_wasm=_ts_tree_cursor_current_node_is_missing_wasm=A.ts_tree_cursor_current_node_is_missing_wasm,Module._ts_tree_cursor_current_node_id_wasm=_ts_tree_cursor_current_node_id_wasm=A.ts_tree_cursor_current_node_id_wasm,Module._ts_tree_cursor_start_position_wasm=_ts_tree_cursor_start_position_wasm=A.ts_tree_cursor_start_position_wasm,Module._ts_tree_cursor_end_position_wasm=_ts_tree_cursor_end_position_wasm=A.ts_tree_cursor_end_position_wasm,Module._ts_tree_cursor_start_index_wasm=_ts_tree_cursor_start_index_wasm=A.ts_tree_cursor_start_index_wasm,Module._ts_tree_cursor_end_index_wasm=_ts_tree_cursor_end_index_wasm=A.ts_tree_cursor_end_index_wasm,Module._ts_tree_cursor_current_field_id_wasm=_ts_tree_cursor_current_field_id_wasm=A.ts_tree_cursor_current_field_id_wasm,Module._ts_tree_cursor_current_depth_wasm=_ts_tree_cursor_current_depth_wasm=A.ts_tree_cursor_current_depth_wasm,Module._ts_tree_cursor_current_descendant_index_wasm=_ts_tree_cursor_current_descendant_index_wasm=A.ts_tree_cursor_current_descendant_index_wasm,Module._ts_tree_cursor_current_node_wasm=_ts_tree_cursor_current_node_wasm=A.ts_tree_cursor_current_node_wasm,Module._ts_node_symbol_wasm=_ts_node_symbol_wasm=A.ts_node_symbol_wasm,Module._ts_node_field_name_for_child_wasm=_ts_node_field_name_for_child_wasm=A.ts_node_field_name_for_child_wasm,Module._ts_node_field_name_for_named_child_wasm=_ts_node_field_name_for_named_child_wasm=A.ts_node_field_name_for_named_child_wasm,Module._ts_node_children_by_field_id_wasm=_ts_node_children_by_field_id_wasm=A.ts_node_children_by_field_id_wasm,Module._ts_node_first_child_for_byte_wasm=_ts_node_first_child_for_byte_wasm=A.ts_node_first_child_for_byte_wasm,Module._ts_node_first_named_child_for_byte_wasm=_ts_node_first_named_child_for_byte_wasm=A.ts_node_first_named_child_for_byte_wasm,Module._ts_node_grammar_symbol_wasm=_ts_node_grammar_symbol_wasm=A.ts_node_grammar_symbol_wasm,Module._ts_node_child_count_wasm=_ts_node_child_count_wasm=A.ts_node_child_count_wasm,Module._ts_node_named_child_count_wasm=_ts_node_named_child_count_wasm=A.ts_node_named_child_count_wasm,Module._ts_node_child_wasm=_ts_node_child_wasm=A.ts_node_child_wasm,Module._ts_node_named_child_wasm=_ts_node_named_child_wasm=A.ts_node_named_child_wasm,Module._ts_node_child_by_field_id_wasm=_ts_node_child_by_field_id_wasm=A.ts_node_child_by_field_id_wasm,Module._ts_node_next_sibling_wasm=_ts_node_next_sibling_wasm=A.ts_node_next_sibling_wasm,Module._ts_node_prev_sibling_wasm=_ts_node_prev_sibling_wasm=A.ts_node_prev_sibling_wasm,Module._ts_node_next_named_sibling_wasm=_ts_node_next_named_sibling_wasm=A.ts_node_next_named_sibling_wasm,Module._ts_node_prev_named_sibling_wasm=_ts_node_prev_named_sibling_wasm=A.ts_node_prev_named_sibling_wasm,Module._ts_node_descendant_count_wasm=_ts_node_descendant_count_wasm=A.ts_node_descendant_count_wasm,Module._ts_node_parent_wasm=_ts_node_parent_wasm=A.ts_node_parent_wasm,Module._ts_node_child_with_descendant_wasm=_ts_node_child_with_descendant_wasm=A.ts_node_child_with_descendant_wasm,Module._ts_node_descendant_for_index_wasm=_ts_node_descendant_for_index_wasm=A.ts_node_descendant_for_index_wasm,Module._ts_node_named_descendant_for_index_wasm=_ts_node_named_descendant_for_index_wasm=A.ts_node_named_descendant_for_index_wasm,Module._ts_node_descendant_for_position_wasm=_ts_node_descendant_for_position_wasm=A.ts_node_descendant_for_position_wasm,Module._ts_node_named_descendant_for_position_wasm=_ts_node_named_descendant_for_position_wasm=A.ts_node_named_descendant_for_position_wasm,Module._ts_node_start_point_wasm=_ts_node_start_point_wasm=A.ts_node_start_point_wasm,Module._ts_node_end_point_wasm=_ts_node_end_point_wasm=A.ts_node_end_point_wasm,Module._ts_node_start_index_wasm=_ts_node_start_index_wasm=A.ts_node_start_index_wasm,Module._ts_node_end_index_wasm=_ts_node_end_index_wasm=A.ts_node_end_index_wasm,Module._ts_node_to_string_wasm=_ts_node_to_string_wasm=A.ts_node_to_string_wasm,Module._ts_node_children_wasm=_ts_node_children_wasm=A.ts_node_children_wasm,Module._ts_node_named_children_wasm=_ts_node_named_children_wasm=A.ts_node_named_children_wasm,Module._ts_node_descendants_of_type_wasm=_ts_node_descendants_of_type_wasm=A.ts_node_descendants_of_type_wasm,Module._ts_node_is_named_wasm=_ts_node_is_named_wasm=A.ts_node_is_named_wasm,Module._ts_node_has_changes_wasm=_ts_node_has_changes_wasm=A.ts_node_has_changes_wasm,Module._ts_node_has_error_wasm=_ts_node_has_error_wasm=A.ts_node_has_error_wasm,Module._ts_node_is_error_wasm=_ts_node_is_error_wasm=A.ts_node_is_error_wasm,Module._ts_node_is_missing_wasm=_ts_node_is_missing_wasm=A.ts_node_is_missing_wasm,Module._ts_node_is_extra_wasm=_ts_node_is_extra_wasm=A.ts_node_is_extra_wasm,Module._ts_node_parse_state_wasm=_ts_node_parse_state_wasm=A.ts_node_parse_state_wasm,Module._ts_node_next_parse_state_wasm=_ts_node_next_parse_state_wasm=A.ts_node_next_parse_state_wasm,Module._ts_query_matches_wasm=_ts_query_matches_wasm=A.ts_query_matches_wasm,Module._ts_query_captures_wasm=_ts_query_captures_wasm=A.ts_query_captures_wasm,Module._memset=_memset=A.memset,Module._memcpy=_memcpy=A.memcpy,Module._memmove=_memmove=A.memmove,Module._iswalpha=_iswalpha=A.iswalpha,Module._iswblank=_iswblank=A.iswblank,Module._iswdigit=_iswdigit=A.iswdigit,Module._iswlower=_iswlower=A.iswlower,Module._iswpunct=_iswpunct=A.iswpunct,Module._iswupper=_iswupper=A.iswupper,Module._iswxdigit=_iswxdigit=A.iswxdigit,Module._memchr=_memchr=A.memchr,Module._strcmp=_strcmp=A.strcmp,Module._strncat=_strncat=A.strncat,Module._strncpy=_strncpy=A.strncpy,Module._towlower=_towlower=A.towlower,Module._towupper=_towupper=A.towupper,_setThrew=A.setThrew,__emscripten_stack_restore=A._emscripten_stack_restore,__emscripten_stack_alloc=A._emscripten_stack_alloc,_emscripten_stack_get_current=A.emscripten_stack_get_current,___wasm_apply_data_relocs=A.__wasm_apply_data_relocs}Q(assignWasmExports,"assignWasmExports");var wasmImports={__heap_base:___heap_base,__indirect_function_table:wasmTable,__memory_base:___memory_base,__stack_high:___stack_high,__stack_low:___stack_low,__stack_pointer:___stack_pointer,__table_base:___table_base,_abort_js:__abort_js,emscripten_resize_heap:_emscripten_resize_heap,fd_close:_fd_close,fd_seek:_fd_seek,fd_write:_fd_write,memory:wasmMemory,tree_sitter_log_callback:_tree_sitter_log_callback,tree_sitter_parse_callback:_tree_sitter_parse_callback,tree_sitter_progress_callback:_tree_sitter_progress_callback,tree_sitter_query_progress_callback:_tree_sitter_query_progress_callback};function callMain(A=[]){var n=resolveGlobalSymbol("main").sym;if(!n)return;A.unshift(thisProgram);var I=A.length,e=stackAlloc((I+1)*4),C=e;A.forEach((B)=>{LE_HEAP_STORE_U32((C>>2)*4,stringToUTF8OnStack(B)),C+=4}),LE_HEAP_STORE_U32((C>>2)*4,0);try{var t=n(I,e);return exitJS(t,!0),t}catch(B){return handleException(B)}}Q(callMain,"callMain");function run(A=arguments_){if(runDependencies>0){dependenciesFulfilled=run;return}if(preRun(),runDependencies>0){dependenciesFulfilled=run;return}function n(){if(Module.calledRun=!0,ABORT)return;initRuntime(),preMain(),readyPromiseResolve?.(Module),Module.onRuntimeInitialized?.();var I=Module.noInitialRun||!1;if(!I)callMain(A);postRun()}if(Q(n,"doRun"),Module.setStatus)Module.setStatus("Running..."),setTimeout(()=>{setTimeout(()=>Module.setStatus(""),1),n()},1);else n()}Q(run,"run");var wasmExports=await createWasm();if(run(),runtimeInitialized)moduleRtn=Module;else moduleRtn=new Promise((A,n)=>{readyPromiseResolve=A,readyPromiseReject=n});return moduleRtn}Q(SA,"Module");var In=SA,FA=null;async function kA(A){return FA??=await In(A)}Q(kA,"initializeBinding");function KA(){return!!FA}Q(KA,"checkModule");var a,eA,iA,hA=P((A)=>{g._ts_parser_delete(A[0]),g._free(A[1])}),AA=class{static{Q(this,"Parser")}[0]=0;[1]=0;logCallback=null;language=null;static async init(A){uA(await kA(A)),a=g._ts_init(),eA=g.getValue(a,"i32"),iA=g.getValue(a+r,"i32")}constructor(){this.initialize(),hA?.register(this,[this[0],this[1]],this)}initialize(){if(!KA())throw Error("cannot construct a Parser before calling `init()`");g._ts_parser_new_wasm(),this[0]=g.getValue(a,"i32"),this[1]=g.getValue(a+r,"i32")}delete(){hA?.unregister(this),g._ts_parser_delete(this[0]),g._free(this[1]),this[0]=0,this[1]=0}setLanguage(A){let n;if(!A)n=0,this.language=null;else if(A.constructor===z){n=A[0];let I=g._ts_language_abi_version(n);if(I<iA||eA<I)throw Error(`Incompatible language version ${I}. Compatibility range ${iA} through ${eA}.`);this.language=A}else throw Error("Argument must be a Language");return g._ts_parser_set_language(this[0],n),this}parse(A,n,I){if(typeof A==="string")g.currentParseCallback=(E)=>A.slice(E);else if(typeof A==="function")g.currentParseCallback=A;else throw Error("Argument must be a string or a function");if(I?.progressCallback)g.currentProgressCallback=I.progressCallback;else g.currentProgressCallback=null;if(this.logCallback)g.currentLogCallback=this.logCallback,g._ts_parser_enable_logger_wasm(this[0],1);else g.currentLogCallback=null,g._ts_parser_enable_logger_wasm(this[0],0);let e=0,C=0;if(I?.includedRanges){e=I.includedRanges.length,C=g._calloc(e,W);let E=C;for(let o=0;o<e;o++)pA(E,I.includedRanges[o]),E+=W}let t=g._ts_parser_parse_wasm(this[0],this[1],n?n[0]:0,C,e);if(!t)return g.currentParseCallback=null,g.currentLogCallback=null,g.currentProgressCallback=null,null;if(!this.language)throw Error("Parser must have a language to parse");let B=new zA(Y,t,this.language,g.currentParseCallback);return g.currentParseCallback=null,g.currentLogCallback=null,g.currentProgressCallback=null,B}reset(){g._ts_parser_reset(this[0])}getIncludedRanges(){g._ts_parser_included_ranges_wasm(this[0]);let A=g.getValue(a,"i32"),n=g.getValue(a+r,"i32"),I=Array(A);if(A>0){let e=n;for(let C=0;C<A;C++)I[C]=Z(e),e+=W;g._free(n)}return I}setLogger(A){if(!A)this.logCallback=null;else if(typeof A!=="function")throw Error("Logger callback must be a function");else this.logCallback=A;return this}getLogger(){return this.logCallback}},gn=1,en=2,Cn=/[\w-]+/g,cn={Zero:0,ZeroOrOne:1,ZeroOrMore:2,One:3,OneOrMore:4},mA=Q((A)=>A.type==="capture","isCaptureStep"),BA=Q((A)=>A.type==="string","isStringStep"),G={Syntax:1,NodeName:2,FieldName:3,CaptureName:4,PatternStructure:5},X=class A extends Error{constructor(n,I,e,C){super(A.formatMessage(n,I));this.kind=n,this.info=I,this.index=e,this.length=C,this.name="QueryError"}kind;info;index;length;static{Q(this,"QueryError")}static formatMessage(n,I){switch(n){case G.NodeName:return`Bad node name '${I.word}'`;case G.FieldName:return`Bad field name '${I.word}'`;case G.CaptureName:return`Bad capture name @${I.word}`;case G.PatternStructure:return`Bad pattern structure at offset ${I.suffix}`;case G.Syntax:return`Bad syntax at offset ${I.suffix}`}}};function MA(A,n,I,e){if(A.length!==3)throw Error(`Wrong number of arguments to \`#${I}\` predicate. Expected 2, got ${A.length-1}`);if(!mA(A[1]))throw Error(`First argument of \`#${I}\` predicate must be a capture. Got "${A[1].value}"`);let C=I==="eq?"||I==="any-eq?",t=!I.startsWith("any-");if(mA(A[2])){let B=A[1].name,E=A[2].name;e[n].push((o)=>{let s=[],d=[];for(let c of o){if(c.name===B)s.push(c.node);if(c.name===E)d.push(c.node)}let l=Q((c,y,N)=>N?c.text===y.text:c.text!==y.text,"compare");return t?s.every((c)=>d.some((y)=>l(c,y,C))):s.some((c)=>d.some((y)=>l(c,y,C)))})}else{let B=A[1].name,E=A[2].value,o=Q((d)=>d.text===E,"matches"),s=Q((d)=>d.text!==E,"doesNotMatch");e[n].push((d)=>{let l=[];for(let y of d)if(y.name===B)l.push(y.node);let c=C?o:s;return t?l.every(c):l.some(c)})}}Q(MA,"parseAnyPredicate");function GA(A,n,I,e){if(A.length!==3)throw Error(`Wrong number of arguments to \`#${I}\` predicate. Expected 2, got ${A.length-1}.`);if(A[1].type!=="capture")throw Error(`First argument of \`#${I}\` predicate must be a capture. Got "${A[1].value}".`);if(A[2].type!=="string")throw Error(`Second argument of \`#${I}\` predicate must be a string. Got @${A[2].name}.`);let C=I==="match?"||I==="any-match?",t=!I.startsWith("any-"),B=A[1].name,E=new RegExp(A[2].value);e[n].push((o)=>{let s=[];for(let l of o)if(l.name===B)s.push(l.node.text);let d=Q((l,c)=>c?E.test(l):!E.test(l),"test");if(s.length===0)return!C;return t?s.every((l)=>d(l,C)):s.some((l)=>d(l,C))})}Q(GA,"parseMatchPredicate");function LA(A,n,I,e){if(A.length<2)throw Error(`Wrong number of arguments to \`#${I}\` predicate. Expected at least 1. Got ${A.length-1}.`);if(A[1].type!=="capture")throw Error(`First argument of \`#${I}\` predicate must be a capture. Got "${A[1].value}".`);let C=I==="any-of?",t=A[1].name,B=A.slice(2);if(!B.every(BA))throw Error(`Arguments to \`#${I}\` predicate must be strings.".`);let E=B.map((o)=>o.value);e[n].push((o)=>{let s=[];for(let d of o)if(d.name===t)s.push(d.node.text);if(s.length===0)return!C;return s.every((d)=>E.includes(d)===C)})}Q(LA,"parseAnyOfPredicate");function UA(A,n,I,e,C){if(A.length<2||A.length>3)throw Error(`Wrong number of arguments to \`#${I}\` predicate. Expected 1 or 2. Got ${A.length-1}.`);if(!A.every(BA))throw Error(`Arguments to \`#${I}\` predicate must be strings.".`);let t=I==="is?"?e:C;if(!t[n])t[n]={};t[n][A[1].value]=A[2]?.value??null}Q(UA,"parseIsPredicate");function JA(A,n,I){if(A.length<2||A.length>3)throw Error(`Wrong number of arguments to \`#set!\` predicate. Expected 1 or 2. Got ${A.length-1}.`);if(!A.every(BA))throw Error('Arguments to `#set!` predicate must be strings.".');if(!I[n])I[n]={};I[n][A[1].value]=A[2]?.value??null}Q(JA,"parseSetDirective");function bA(A,n,I,e,C,t,B,E,o,s,d){if(n===gn){let l=e[I];t.push({type:"capture",name:l})}else if(n===en)t.push({type:"string",value:C[I]});else if(t.length>0){if(t[0].type!=="string")throw Error("Predicates must begin with a literal value");let l=t[0].value;switch(l){case"any-not-eq?":case"not-eq?":case"any-eq?":case"eq?":MA(t,A,l,B);break;case"any-not-match?":case"not-match?":case"any-match?":case"match?":GA(t,A,l,B);break;case"not-any-of?":case"any-of?":LA(t,A,l,B);break;case"is?":case"is-not?":UA(t,A,l,s,d);break;case"set!":JA(t,A,o);break;default:E[A].push({operator:l,operands:t.slice(1)})}t.length=0}}Q(bA,"parsePattern");function tA(A,n){return new TextEncoder().encodeInto(A,new Uint8Array(n)).read}Q(tA,"indexForByteOffset");var fA=P((A)=>{g._ts_query_delete(A)}),EA=class{static{Q(this,"Query")}[0]=0;exceededMatchLimit;textPredicates;source;captureNames;captureQuantifiers;predicates;setProperties;assertedProperties;refutedProperties;matchLimit;constructor(A,n){let I=g.lengthBytesUTF8(n),e=g._malloc(I+1);g.stringToUTF8(n,e,I+1);let C=g._ts_query_new(A[0],e,I,a,a+r);if(!C){let _=g.getValue(a+r,"i32"),f=g.getValue(a,"i32"),w=g.UTF8ToString(e,f).length,p=n.slice(w,w+100).split(`
`)[0],m=p.match(Cn)?.[0]??"";switch(g._free(e),_){case G.Syntax:throw new X(G.Syntax,{suffix:`${w}: '${p}'...`},w,0);case G.NodeName:throw new X(_,{word:m},w,m.length);case G.FieldName:throw new X(_,{word:m},w,m.length);case G.CaptureName:throw new X(_,{word:m},w,m.length);case G.PatternStructure:throw new X(_,{suffix:`${w}: '${p}'...`},w,0)}}let t=g._ts_query_string_count(C),B=g._ts_query_capture_count(C),E=g._ts_query_pattern_count(C),o=Array(B),s=Array(E),d=Array(t);for(let _=0;_<B;_++){let f=g._ts_query_capture_name_for_id(C,_,a),w=g.getValue(a,"i32");o[_]=g.UTF8ToString(f,w)}for(let _=0;_<E;_++){let f=Array(B);for(let w=0;w<B;w++){let p=g._ts_query_capture_quantifier_for_id(C,_,w);f[w]=p}s[_]=f}for(let _=0;_<t;_++){let f=g._ts_query_string_value_for_id(C,_,a),w=g.getValue(a,"i32");d[_]=g.UTF8ToString(f,w)}let l=Array(E),c=Array(E),y=Array(E),N=Array(E),L=Array(E);for(let _=0;_<E;_++){let f=g._ts_query_predicates_for_pattern(C,_,a),w=g.getValue(a,"i32");N[_]=[],L[_]=[];let p=[],m=f;for(let b=0;b<w;b++){let k=g.getValue(m,"i32");m+=r;let R=g.getValue(m,"i32");m+=r,bA(_,k,R,o,d,p,L,N,l,c,y)}Object.freeze(L[_]),Object.freeze(N[_]),Object.freeze(l[_]),Object.freeze(c[_]),Object.freeze(y[_])}g._free(e),this[0]=C,this.captureNames=o,this.captureQuantifiers=s,this.textPredicates=L,this.source=n,this.predicates=N,this.setProperties=l,this.assertedProperties=c,this.refutedProperties=y,this.exceededMatchLimit=!1,fA?.register(this,C,this)}delete(){fA?.unregister(this),g._ts_query_delete(this[0]),this[0]=0}matches(A,n={}){let I=n.startPosition??S,e=n.endPosition??S,C=n.startIndex??0,t=n.endIndex??0,B=n.startContainingPosition??S,E=n.endContainingPosition??S,o=n.startContainingIndex??0,s=n.endContainingIndex??0,d=n.matchLimit??4294967295,l=n.maxStartDepth??4294967295,c=n.progressCallback;if(typeof d!=="number")throw Error("Arguments must be numbers");if(this.matchLimit=d,t!==0&&C>t)throw Error("`startIndex` cannot be greater than `endIndex`");if(e!==S&&(I.row>e.row||I.row===e.row&&I.column>e.column))throw Error("`startPosition` cannot be greater than `endPosition`");if(s!==0&&o>s)throw Error("`startContainingIndex` cannot be greater than `endContainingIndex`");if(E!==S&&(B.row>E.row||B.row===E.row&&B.column>E.column))throw Error("`startContainingPosition` cannot be greater than `endContainingPosition`");if(c)g.currentQueryProgressCallback=c;D(A),g._ts_query_matches_wasm(this[0],A.tree[0],I.row,I.column,e.row,e.column,C,t,B.row,B.column,E.row,E.column,o,s,d,l);let y=g.getValue(a,"i32"),N=g.getValue(a+r,"i32"),L=g.getValue(a+2*r,"i32"),_=Array(y);this.exceededMatchLimit=Boolean(L);let f=0,w=N;for(let p=0;p<y;p++){let m=g.getValue(w,"i32");w+=r;let b=g.getValue(w,"i32");w+=r;let k=Array(b);if(w=CA(this,A.tree,w,m,k),this.textPredicates[m].every((R)=>R(k))){_[f]={patternIndex:m,captures:k};let R=this.setProperties[m];_[f].setProperties=R;let H=this.assertedProperties[m];_[f].assertedProperties=H;let x=this.refutedProperties[m];_[f].refutedProperties=x,f++}}return _.length=f,g._free(N),g.currentQueryProgressCallback=null,_}captures(A,n={}){let I=n.startPosition??S,e=n.endPosition??S,C=n.startIndex??0,t=n.endIndex??0,B=n.startContainingPosition??S,E=n.endContainingPosition??S,o=n.startContainingIndex??0,s=n.endContainingIndex??0,d=n.matchLimit??4294967295,l=n.maxStartDepth??4294967295,c=n.progressCallback;if(typeof d!=="number")throw Error("Arguments must be numbers");if(this.matchLimit=d,t!==0&&C>t)throw Error("`startIndex` cannot be greater than `endIndex`");if(e!==S&&(I.row>e.row||I.row===e.row&&I.column>e.column))throw Error("`startPosition` cannot be greater than `endPosition`");if(s!==0&&o>s)throw Error("`startContainingIndex` cannot be greater than `endContainingIndex`");if(E!==S&&(B.row>E.row||B.row===E.row&&B.column>E.column))throw Error("`startContainingPosition` cannot be greater than `endContainingPosition`");if(c)g.currentQueryProgressCallback=c;D(A),g._ts_query_captures_wasm(this[0],A.tree[0],I.row,I.column,e.row,e.column,C,t,B.row,B.column,E.row,E.column,o,s,d,l);let y=g.getValue(a,"i32"),N=g.getValue(a+r,"i32"),L=g.getValue(a+2*r,"i32"),_=[];this.exceededMatchLimit=Boolean(L);let f=[],w=N;for(let p=0;p<y;p++){let m=g.getValue(w,"i32");w+=r;let b=g.getValue(w,"i32");w+=r;let k=g.getValue(w,"i32");if(w+=r,f.length=b,w=CA(this,A.tree,w,m,f),this.textPredicates[m].every((R)=>R(f))){let R=f[k],H=this.setProperties[m];R.setProperties=H;let x=this.assertedProperties[m];R.assertedProperties=x;let O=this.refutedProperties[m];R.refutedProperties=O,_.push(R)}}return g._free(N),g.currentQueryProgressCallback=null,_}predicatesForPattern(A){return this.predicates[A]}disableCapture(A){let n=g.lengthBytesUTF8(A),I=g._malloc(n+1);g.stringToUTF8(A,I,n+1),g._ts_query_disable_capture(this[0],I,n),g._free(I)}disablePattern(A){if(A>=this.predicates.length)throw Error(`Pattern index is ${A} but the pattern count is ${this.predicates.length}`);g._ts_query_disable_pattern(this[0],A)}didExceedMatchLimit(){return this.exceededMatchLimit}startIndexForPattern(A){if(A>=this.predicates.length)throw Error(`Pattern index is ${A} but the pattern count is ${this.predicates.length}`);let n=g._ts_query_start_byte_for_pattern(this[0],A);return tA(this.source,n)}endIndexForPattern(A){if(A>=this.predicates.length)throw Error(`Pattern index is ${A} but the pattern count is ${this.predicates.length}`);let n=g._ts_query_end_byte_for_pattern(this[0],A);return tA(this.source,n)}patternCount(){return g._ts_query_pattern_count(this[0])}captureIndexForName(A){return this.captureNames.indexOf(A)}isPatternRooted(A){return g._ts_query_is_pattern_rooted(this[0],A)===1}isPatternNonLocal(A){return g._ts_query_is_pattern_non_local(this[0],A)===1}isPatternGuaranteedAtStep(A){let n=g.lengthBytesUTF8(this.source.slice(0,A));return g._ts_query_is_pattern_guaranteed_at_step(this[0],n)===1}};var v={bash:{wasm:"tree-sitter-bash.wasm",title:"Bash",scope:"source.bash",fileTypes:["sh","bash","bashrc","bash_profile","bash_login","bash_logout","bash_aliases","PKGBUILD","APKBUILD","ebuild","eclass"],injectionRegex:"^(bash|sh|shell|shellscript)$",queries:{highlights:`; Highlights for Bash.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Words without a role (most
; arguments) are left plain.

(comment) @comment

; Keywords
; --------

[
  "if"
  "then"
  "elif"
  "else"
  "fi"
  "case"
  "esac"
] @keyword.conditional

[
  "for"
  "select"
  "in"
  "while"
  "until"
  "do"
  "done"
] @keyword.repeat

"function" @keyword.function

[
  "declare"
  "typeset"
  "export"
  "readonly"
  "local"
  "unset"
  "unsetenv"
] @keyword

; Literals
; --------

[
  (string)
  (raw_string)
  (ansi_c_string)
  (translated_string)
  (heredoc_body)
] @string

(regex) @string.regexp

[
  (heredoc_start)
  (heredoc_end)
] @label

(number) @number

(file_descriptor) @number

; Variables
; ---------

(variable_name) @variable

(special_variable_name) @variable.builtin

((variable_name) @variable.builtin
  (#any-of? @variable.builtin
    "BASH" "BASHOPTS" "BASHPID" "BASH_ALIASES" "BASH_ARGC" "BASH_ARGV"
    "BASH_ARGV0" "BASH_CMDS" "BASH_COMMAND" "BASH_LINENO" "BASH_REMATCH"
    "BASH_SOURCE" "BASH_SUBSHELL" "BASH_VERSINFO" "BASH_VERSION" "CDPATH"
    "COLUMNS" "COMP_CWORD" "COMP_LINE" "COMP_POINT" "COMP_WORDS" "COMPREPLY"
    "DIRSTACK" "EPOCHREALTIME" "EPOCHSECONDS" "EUID" "FUNCNAME" "GROUPS" "HOME"
    "HOSTNAME" "HOSTTYPE" "IFS" "LINENO" "LINES" "MACHTYPE" "OLDPWD" "OPTARG"
    "OPTERR" "OPTIND" "OSTYPE" "PATH" "PIPESTATUS" "PPID" "PS1" "PS2" "PS3"
    "PS4" "PWD" "RANDOM" "REPLY" "SECONDS" "SHELL" "SHELLOPTS" "SHLVL" "SRANDOM"
    "UID"))

; Options passed to a command: -x, --flag, --name=value
(command
  argument: (word) @variable.parameter
  (#match? @variable.parameter "^-"))

; Functions and commands
; ----------------------

(command_name
  (word) @function.call)

((command_name
  (word) @function.builtin)
  (#any-of? @function.builtin
    "." ":" "[" "alias" "bg" "bind" "break" "builtin" "caller" "cd" "command"
    "compgen" "complete" "compopt" "continue" "coproc" "dirs" "disown" "echo"
    "enable" "eval" "exec" "exit" "false" "fc" "fg" "getopts" "hash" "help"
    "history" "jobs" "kill" "let" "logout" "mapfile" "popd" "printf" "pushd"
    "pwd" "read" "readarray" "return" "set" "shift" "shopt" "source" "suspend"
    "test" "time" "times" "trap" "true" "type" "ulimit" "umask" "unalias"
    "wait"))

(function_definition
  name: (word) @function)

; Operators
; ---------

[
  "|"
  "|&"
  "&&"
  "||"
  "!"
  "="
  "+="
  "=="
  "!="
  "=~"
  "<"
  ">"
  ">>"
  "&>"
  "&>>"
  "<&"
  ">&"
  ">|"
  "<>"
  "<<"
  "<<-"
  "<<<"
] @operator

(test_operator) @operator

(binary_expression
  operator: _ @operator)

(unary_expression
  operator: _ @operator)

(postfix_expression
  operator: _ @operator)

(ternary_expression
  [
    "?"
    ":"
  ] @operator)

(expansion
  [
    "#"
    "!"
  ] @operator)

(expansion
  operator: _ @operator)

; Punctuation
; -----------

[
  "("
  ")"
  "(("
  "{"
  "}"
  "["
  "]"
  "[["
  "]]"
] @punctuation.bracket

[
  ";"
  "&"
  ";;"
  ";&"
  ";;&"
] @punctuation.delimiter

(simple_expansion
  "$" @punctuation.special)

(expansion
  [
    "\${"
    "}"
  ] @punctuation.special)

(command_substitution
  [
    "$("
    ")"
    "\`"
  ] @punctuation.special)

(arithmetic_expansion
  [
    "$(("
    "$["
    ")"
    "]"
  ] @punctuation.special)

(process_substitution
  [
    "<("
    ">("
    ")"
  ] @punctuation.special)

(translated_string
  "$\\"" @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; The script given to \`bash -c\`, \`sh -c\` and \`eval\` in single quotes.
((command
  name: (command_name
    (word) @_command)
  argument: (word) @_flag
  .
  argument: (raw_string) @injection.content)
  (#any-of? @_command "bash" "sh")
  (#eq? @_flag "-c")
  (#offset! @injection.content 0 1 0 -1)
  (#set! injection.language "bash"))

((command
  name: (command_name
    (word) @_command)
  .
  argument: (raw_string) @injection.content)
  (#eq? @_command "eval")
  (#offset! @injection.content 0 1 0 -1)
  (#set! injection.language "bash"))
`,locals:`; Scopes
; ------

; Variables are global unless declared with \`local\` (or \`declare\` and
; \`typeset\`) inside a function, so a function body is a scope only for those.
[
  (program)
  (function_definition)
] @local.scope

; Definitions
; -----------

(variable_assignment
  name: (variable_name) @local.definition.var)

(variable_assignment
  name: (subscript
    name: (variable_name) @local.definition.var))

(declaration_command
  (variable_name) @local.definition.var)

(for_statement
  variable: (variable_name) @local.definition.var)

(function_definition
  name: (word) @local.definition.function)

; References
; ----------

(simple_expansion
  (variable_name) @local.reference)

(expansion
  (variable_name) @local.reference)

(expansion
  (subscript
    name: (variable_name) @local.reference))

; Bare names in arithmetic: $(( n + 1 )), (( i++ )).
(arithmetic_expansion
  (variable_name) @local.reference)

(arithmetic_command
  (variable_name) @local.reference)

([
  (binary_expression)
  (unary_expression)
  (postfix_expression)
  (ternary_expression)
  (parenthesized_expression)
]
  (variable_name) @local.reference)
`,tags:`; Functions a script defines, and the commands it runs.

(function_definition
  name: (word) @name) @definition.function

(command
  name: (command_name
    (word) @name)) @reference.call
`,folds:`[
  (function_definition)
  (compound_statement)
  (subshell)
  (if_statement)
  (elif_clause)
  (else_clause)
  (while_statement)
  (for_statement)
  (c_style_for_statement)
  (do_group)
  (case_statement)
  (case_item)
  (command_substitution)
  (heredoc_body)
  (array)
] @fold
`}},batch:{wasm:"tree-sitter-batch.wasm",title:"Batch",scope:"source.batch",fileTypes:["bat","cmd","btm","BAT","CMD"],injectionRegex:"^(batch|bat|cmd|dosbatch|winbatch)$",queries:{highlights:`; Highlights for Windows batch files.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Batch is case-insensitive, so
; name matches spell out both cases.

(comment) @comment

(label) @label

; Keywords
; --------

[
  "if"
  "else"
  "not"
  "exist"
  "defined"
  "errorlevel"
  "cmdextversion"
  "/i"
] @keyword.conditional

[
  "for"
  "in"
  "do"
  "/d"
  "/r"
  "/l"
  "/f"
] @keyword.repeat

"set" @keyword

(set_statement
  option: _ @keyword)

"@" @keyword

; Commands
; --------

(command_name) @function.call

((command_name) @function.builtin
  (#match? @function.builtin "^([Aa][Ss][Ss][Oo][Cc]|[Bb][Rr][Ee][Aa][Kk]|[Cc][Aa][Ll][Ll]|[Cc][Dd]|[Cc][Hh][Dd][Ii][Rr]|[Cc][Ll][Ss]|[Cc][Oo][Ll][Oo][Rr]|[Cc][Oo][Pp][Yy]|[Dd][Aa][Tt][Ee]|[Dd][Ee][Ll]|[Dd][Ii][Rr]|[Ee][Cc][Hh][Oo]|[Ee][Nn][Dd][Ll][Oo][Cc][Aa][Ll]|[Ee][Rr][Aa][Ss][Ee]|[Ee][Xx][Ii][Tt]|[Ff][Tt][Yy][Pp][Ee]|[Gg][Oo][Tt][Oo]|[Mm][Dd]|[Mm][Kk][Dd][Ii][Rr]|[Mm][Kk][Ll][Ii][Nn][Kk]|[Mm][Oo][Vv][Ee]|[Pp][Aa][Tt][Hh]|[Pp][Aa][Uu][Ss][Ee]|[Pp][Oo][Pp][Dd]|[Pp][Rr][Oo][Mm][Pp][Tt]|[Pp][Uu][Ss][Hh][Dd]|[Rr][Dd]|[Rr][Ee][Nn]|[Rr][Ee][Nn][Aa][Mm][Ee]|[Rr][Mm][Dd][Ii][Rr]|[Ss][Ee][Tt][Ll][Oo][Cc][Aa][Ll]|[Ss][Hh][Ii][Ff][Tt]|[Ss][Tt][Aa][Rr][Tt]|[Tt][Ii][Mm][Ee]|[Tt][Ii][Tt][Ll][Ee]|[Tt][Yy][Pp][Ee]|[Vv][Ee][Rr]|[Vv][Ee][Rr][Ii][Ff][Yy]|[Vv][Oo][Ll])$"))

; \`echo.\`, \`echo:\` and \`echo(\` print their text.
((command_name) @function.builtin
  (#match? @function.builtin "^[Ee][Cc][Hh][Oo][.:(/\\\\\\\\,;=+\\\\[\\\\]]"))

; \`goto label\`, \`call :label\`
(command
  name: (command_name) @function.builtin
  .
  argument: (word) @label
  (#match? @function.builtin "^([Gg][Oo][Tt][Oo]|[Cc][Aa][Ll][Ll])$"))

; Options passed to a command: /b, -x, --flag
(command
  argument: (word) @variable.parameter
  (#match? @variable.parameter "^(/|-)"))

; Literals
; --------

[
  (string)
  (value)
] @string

(command_string) @string.special

(escape_sequence) @string.escape

; Variables
; ---------

(variable_name) @variable

[
  (variable)
  (delayed_variable)
] @variable

[
  (parameter)
  (for_variable)
] @variable.parameter

; Operators
; ---------

[
  "&"
  "&&"
  "||"
  "|"
  ">"
  ">>"
  "<"
  ">&"
  "<&"
  "=="
  "equ"
  "neq"
  "lss"
  "leq"
  "gtr"
  "geq"
  "="
] @operator

; Punctuation
; -----------

[
  "("
  ")"
] @punctuation.bracket

[
  ","
  ";"
] @punctuation.delimiter
`,tags:`; Labels are the subroutines and jump targets of a script; \`call :label\` and
; \`goto label\` refer to them.

(label) @name @definition.function

(command
  name: (command_name) @_name
  .
  argument: (word) @name
  (#match? @_name "^([Gg][Oo][Tt][Oo]|[Cc][Aa][Ll][Ll])$")
  (#match? @name "^:?[^:]")) @reference.call
`,folds:`[
  (block)
  (for_statement)
  (if_statement)
] @fold
`}},c:{wasm:"tree-sitter-c.wasm",title:"C",scope:"source.c",fileTypes:["c","h"],injectionRegex:"^(c|h)$",queries:{highlights:`; Highlights for C.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; Identifiers
; -----------

(identifier) @variable

; Names in all caps are usually macros or enum constants.
((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

(type_identifier) @type

(field_identifier) @property

(statement_identifier) @label

(enumerator
  name: (identifier) @constant)

(parameter_declaration
  declarator: (identifier) @variable.parameter)

(parameter_declaration
  declarator: (pointer_declarator
    declarator: (identifier) @variable.parameter))

(parameter_declaration
  declarator: (array_declarator
    declarator: (identifier) @variable.parameter))

; Types
; -----

[
  (primitive_type)
  (sized_type_specifier)
  (bitint_type)
] @type.builtin

; The usual typedefs from the standard and POSIX headers.
((type_identifier) @type.builtin
  (#match? @type.builtin "^(u?int(8|16|32|64|max|ptr)?_t|u?int_(least|fast)(8|16|32|64)_t|size_t|ssize_t|ptrdiff_t|wchar_t|char(8|16|32)_t|max_align_t|nullptr_t|off_t|FILE|va_list)$"))

(macro_type_specifier
  name: (identifier) @function.macro)

; Functions
; ---------

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (field_expression
    field: (field_identifier) @function.call))

(function_declarator
  declarator: (identifier) @function)

(function_declarator
  declarator: (parenthesized_declarator
    (pointer_declarator
      declarator: (field_identifier) @property)))

; Attributes and macros used as modifiers
; ---------------------------------------

(attribute
  prefix: (identifier) @attribute)

(attribute
  name: (identifier) @attribute)

(macro_modifier) @attribute

(macro_modifier
  function: (identifier) @attribute)

; Preprocessor
; ------------

[
  "#include"
  "#define"
  "#if"
  "#ifdef"
  "#ifndef"
  "#elif"
  "#elifdef"
  "#elifndef"
  (preproc_else)
  (preproc_endif)
  (preproc_directive)
] @keyword.directive

"defined" @keyword.directive

(preproc_def
  name: (identifier) @constant.macro)

(preproc_function_def
  name: (identifier) @function.macro)

(preproc_params
  (identifier) @variable.parameter)

(preproc_ifdef
  name: (identifier) @constant.macro)

(preproc_elifdef
  name: (identifier) @constant.macro)

(preproc_defined
  name: (identifier) @constant.macro)

; Keywords
; --------

[
  "typedef"
  "struct"
  "union"
  "enum"
  "_Generic"
  "static_assert"
  "_Static_assert"
  "__declspec"
  "__based"
  "__extension__"
] @keyword

[
  (storage_class_specifier)
  (type_qualifier)
  (ms_call_modifier)
  (ms_pointer_modifier)
] @keyword.modifier

[
  "__attribute__"
  "__attribute"
  "alignas"
  "_Alignas"
] @keyword.modifier

[
  "typeof"
  "typeof_unqual"
  "__typeof"
  "__typeof__"
  "__typeof_unqual"
  "__typeof_unqual__"
  "_Atomic"
  "_BitInt"
] @keyword.type

[
  "sizeof"
  "alignof"
  "_Alignof"
  "__alignof"
  "__alignof__"
  "__real"
  "__real__"
  "__imag"
  "__imag__"
] @keyword.operator

(asm_expression
  [
    "asm"
    "__asm"
    "__asm__"
  ] @keyword)

(asm_expression
  qualifier: _ @keyword.modifier)

[
  "if"
  "else"
  "switch"
  "case"
  "default"
] @keyword.conditional

[
  "while"
  "do"
  "for"
] @keyword.repeat

[
  "break"
  "continue"
  "goto"
] @keyword

"return" @keyword.return

(linkage_specification
  "extern" @keyword.modifier)

; Literals
; --------

[
  (string_literal)
  (system_lib_string)
] @string

(system_lib_string) @string.special.path

(preproc_include
  path: (string_literal) @string.special.path)

(escape_sequence) @string.escape

(char_literal) @character

(number_literal) @number

((number_literal) @number.float
  (#match? @number.float "^(0[xX][0-9a-fA-F']*\\\\.?[0-9a-fA-F']*[pP]|[0-9']*\\\\.|[0-9']+[eE]|\\\\.[0-9])"))

[
  (true)
  (false)
] @boolean

(null) @constant.builtin

(comment) @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^(///[^/]|/\\\\*\\\\*[^*/])"))

; Operators and punctuation
; -------------------------

[
  "="
  "*="
  "/="
  "%="
  "+="
  "-="
  "<<="
  ">>="
  "&="
  "^="
  "|="
  "||"
  "&&"
  "|"
  "^"
  "&"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "<<"
  ">>"
  "+"
  "-"
  "*"
  "/"
  "%"
  "!"
  "~"
  "++"
  "--"
  "->"
  "?"
] @operator

(conditional_expression
  ":" @operator)

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ";"
  ","
  "."
  ":"
  "::"
  "..."
] @punctuation.delimiter

(field_expression
  "." @operator)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

(asm_expression
  template: [
    (string_literal)
    (concatenated_string)
  ] @injection.content
  (#set! injection.language "asm"))
`,locals:`; Scopes
; ------

[
  (translation_unit)
  (function_definition)
  (compound_statement)
  (for_statement)
  (if_statement)
  (while_statement)
  (do_statement)
  (switch_statement)
  (statement_expression)
] @local.scope

; Definitions
; -----------

(declaration
  declarator: (identifier) @local.definition.var)

(declaration
  declarator: (init_declarator
    declarator: (identifier) @local.definition.var))

(declaration
  declarator: (pointer_declarator
    declarator: (identifier) @local.definition.var))

(declaration
  declarator: (init_declarator
    declarator: (pointer_declarator
      declarator: (identifier) @local.definition.var)))

(declaration
  declarator: (array_declarator
    declarator: (identifier) @local.definition.var))

(declaration
  declarator: (init_declarator
    declarator: (array_declarator
      declarator: (identifier) @local.definition.var)))

(parameter_declaration
  declarator: (identifier) @local.definition.parameter)

(parameter_declaration
  declarator: (pointer_declarator
    declarator: (identifier) @local.definition.parameter))

(parameter_declaration
  declarator: (array_declarator
    declarator: (identifier) @local.definition.parameter))

(function_definition
  declarator: (function_declarator
    declarator: (identifier) @local.definition.function))

(function_definition
  declarator: (pointer_declarator
    declarator: (function_declarator
      declarator: (identifier) @local.definition.function)))

(type_definition
  declarator: (type_identifier) @local.definition.type)

(enumerator
  name: (identifier) @local.definition.constant)

(labeled_statement
  label: (statement_identifier) @local.definition.label)

(preproc_def
  name: (identifier) @local.definition.macro)

(preproc_function_def
  name: (identifier) @local.definition.macro)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
`,tags:`(function_definition
  declarator: (function_declarator
    declarator: (identifier) @name)) @definition.function

(function_definition
  declarator: (pointer_declarator
    declarator: (function_declarator
      declarator: (identifier) @name))) @definition.function

(declaration
  declarator: (function_declarator
    declarator: (identifier) @name)) @definition.function

(declaration
  declarator: (pointer_declarator
    declarator: (function_declarator
      declarator: (identifier) @name))) @definition.function

(type_definition
  declarator: (type_identifier) @name) @definition.type

(struct_specifier
  name: (type_identifier) @name
  body: (_)) @definition.class

(union_specifier
  name: (type_identifier) @name
  body: (_)) @definition.class

(enum_specifier
  name: (type_identifier) @name
  body: (_)) @definition.type

(enumerator
  name: (identifier) @name) @definition.constant

(field_declaration
  declarator: (field_identifier) @name) @definition.field

(preproc_def
  name: (identifier) @name) @definition.macro

(preproc_function_def
  name: (identifier) @name) @definition.macro

(call_expression
  function: [
    (identifier) @name
    (field_expression
      field: (field_identifier) @name)
  ]) @reference.call
`,folds:`[
  (compound_statement)
  (field_declaration_list)
  (enumerator_list)
  (initializer_list)
  (declaration_list)
  (parameter_list)
  (argument_list)
  (case_statement)
  (preproc_function_def)
  (comment)
] @fold
`}},cmake:{wasm:"tree-sitter-cmake.wasm",title:"CMake",scope:"source.cmake",fileTypes:["cmake","CMakeLists.txt"],injectionRegex:"^cmake$",queries:{highlights:`;; Highlights for CMake.
;;
;; When several patterns match a node, the last one wins, so general patterns
;; come first and more specific ones after them.
;;
;; Command names ignore case. Builtin commands are matched in lower and upper
;; case, the two ways they are written in practice.

; Commands
; --------

(command
  name: (identifier) @function.call)

((command
  name: (identifier) @function.builtin)
  (#match? @function.builtin "^(add_compile_definitions|add_compile_options|add_custom_command|add_custom_target|add_definitions|add_dependencies|add_executable|add_library|add_link_options|add_subdirectory|add_test|aux_source_directory|break|build_command|cmake_file_api|cmake_host_system_information|cmake_instrumentation|cmake_language|cmake_minimum_required|cmake_parse_arguments|cmake_path|cmake_pkg_config|cmake_policy|configure_file|continue|create_test_sourcelist|ctest_build|ctest_configure|ctest_coverage|ctest_empty_binary_directory|ctest_memcheck|ctest_read_custom_files|ctest_run_script|ctest_sleep|ctest_start|ctest_submit|ctest_test|ctest_update|ctest_upload|define_property|enable_language|enable_testing|execute_process|export|file|find_file|find_library|find_package|find_path|find_program|fltk_wrap_ui|get_cmake_property|get_directory_property|get_filename_component|get_property|get_source_file_property|get_target_property|get_test_property|include|include_directories|include_external_msproject|include_guard|include_regular_expression|install|link_directories|link_libraries|list|load_cache|mark_as_advanced|math|message|option|project|qt_wrap_cpp|qt_wrap_ui|remove_definitions|return|separate_arguments|set|set_directory_properties|set_property|set_source_files_properties|set_target_properties|set_tests_properties|site_name|source_group|string|target_compile_definitions|target_compile_features|target_compile_options|target_include_directories|target_link_directories|target_link_libraries|target_link_options|target_precompile_headers|target_sources|try_compile|try_run|unset|variable_watch|ADD_COMPILE_DEFINITIONS|ADD_COMPILE_OPTIONS|ADD_CUSTOM_COMMAND|ADD_CUSTOM_TARGET|ADD_DEFINITIONS|ADD_DEPENDENCIES|ADD_EXECUTABLE|ADD_LIBRARY|ADD_LINK_OPTIONS|ADD_SUBDIRECTORY|ADD_TEST|AUX_SOURCE_DIRECTORY|BREAK|BUILD_COMMAND|CMAKE_FILE_API|CMAKE_HOST_SYSTEM_INFORMATION|CMAKE_INSTRUMENTATION|CMAKE_LANGUAGE|CMAKE_MINIMUM_REQUIRED|CMAKE_PARSE_ARGUMENTS|CMAKE_PATH|CMAKE_PKG_CONFIG|CMAKE_POLICY|CONFIGURE_FILE|CONTINUE|CREATE_TEST_SOURCELIST|CTEST_BUILD|CTEST_CONFIGURE|CTEST_COVERAGE|CTEST_EMPTY_BINARY_DIRECTORY|CTEST_MEMCHECK|CTEST_READ_CUSTOM_FILES|CTEST_RUN_SCRIPT|CTEST_SLEEP|CTEST_START|CTEST_SUBMIT|CTEST_TEST|CTEST_UPDATE|CTEST_UPLOAD|DEFINE_PROPERTY|ENABLE_LANGUAGE|ENABLE_TESTING|EXECUTE_PROCESS|EXPORT|FILE|FIND_FILE|FIND_LIBRARY|FIND_PACKAGE|FIND_PATH|FIND_PROGRAM|FLTK_WRAP_UI|GET_CMAKE_PROPERTY|GET_DIRECTORY_PROPERTY|GET_FILENAME_COMPONENT|GET_PROPERTY|GET_SOURCE_FILE_PROPERTY|GET_TARGET_PROPERTY|GET_TEST_PROPERTY|INCLUDE|INCLUDE_DIRECTORIES|INCLUDE_EXTERNAL_MSPROJECT|INCLUDE_GUARD|INCLUDE_REGULAR_EXPRESSION|INSTALL|LINK_DIRECTORIES|LINK_LIBRARIES|LIST|LOAD_CACHE|MARK_AS_ADVANCED|MATH|MESSAGE|OPTION|PROJECT|QT_WRAP_CPP|QT_WRAP_UI|REMOVE_DEFINITIONS|RETURN|SEPARATE_ARGUMENTS|SET|SET_DIRECTORY_PROPERTIES|SET_PROPERTY|SET_SOURCE_FILES_PROPERTIES|SET_TARGET_PROPERTIES|SET_TESTS_PROPERTIES|SITE_NAME|SOURCE_GROUP|STRING|TARGET_COMPILE_DEFINITIONS|TARGET_COMPILE_FEATURES|TARGET_COMPILE_OPTIONS|TARGET_INCLUDE_DIRECTORIES|TARGET_LINK_DIRECTORIES|TARGET_LINK_LIBRARIES|TARGET_LINK_OPTIONS|TARGET_PRECOMPILE_HEADERS|TARGET_SOURCES|TRY_COMPILE|TRY_RUN|UNSET|VARIABLE_WATCH)$"))

((command
  name: (identifier) @keyword.return)
  (#match? @keyword.return "^(return|RETURN)$"))

((command
  name: (identifier) @keyword.repeat)
  (#match? @keyword.repeat "^(break|continue|BREAK|CONTINUE)$"))

[
  "if"
  "elseif"
  "else"
  "endif"
] @keyword.conditional

[
  "foreach"
  "endforeach"
  "while"
  "endwhile"
] @keyword.repeat

[
  "function"
  "endfunction"
  "macro"
  "endmacro"
] @keyword.function

[
  "block"
  "endblock"
] @keyword

; Arguments
; ---------

(quoted_argument) @string

(bracket_argument) @string

[
  (escape_sequence)
  (line_continuation)
] @string.escape

((unquoted_argument) @boolean
  (#match? @boolean "^(ON|OFF|TRUE|FALSE|YES|NO|IGNORE|NOTFOUND|[A-Za-z0-9_]*-NOTFOUND)$"))

; Conditions in if(), elseif() and while().
((if_command
  arguments: (argument_list
    (unquoted_argument) @keyword.operator))
  (#match? @keyword.operator "^(NOT|AND|OR|COMMAND|POLICY|TARGET|TEST|DEFINED|EXISTS|IS_READABLE|IS_WRITABLE|IS_EXECUTABLE|IS_NEWER_THAN|IS_DIRECTORY|IS_SYMLINK|IS_ABSOLUTE|MATCHES|LESS|GREATER|EQUAL|LESS_EQUAL|GREATER_EQUAL|STRLESS|STRGREATER|STREQUAL|STRLESS_EQUAL|STRGREATER_EQUAL|VERSION_LESS|VERSION_GREATER|VERSION_EQUAL|VERSION_LESS_EQUAL|VERSION_GREATER_EQUAL|IN_LIST|PATH_EQUAL)$"))

((elseif_command
  arguments: (argument_list
    (unquoted_argument) @keyword.operator))
  (#match? @keyword.operator "^(NOT|AND|OR|COMMAND|POLICY|TARGET|TEST|DEFINED|EXISTS|IS_READABLE|IS_WRITABLE|IS_EXECUTABLE|IS_NEWER_THAN|IS_DIRECTORY|IS_SYMLINK|IS_ABSOLUTE|MATCHES|LESS|GREATER|EQUAL|LESS_EQUAL|GREATER_EQUAL|STRLESS|STRGREATER|STREQUAL|STRLESS_EQUAL|STRGREATER_EQUAL|VERSION_LESS|VERSION_GREATER|VERSION_EQUAL|VERSION_LESS_EQUAL|VERSION_GREATER_EQUAL|IN_LIST|PATH_EQUAL)$"))

((while_command
  arguments: (argument_list
    (unquoted_argument) @keyword.operator))
  (#match? @keyword.operator "^(NOT|AND|OR|COMMAND|POLICY|TARGET|TEST|DEFINED|EXISTS|IS_READABLE|IS_WRITABLE|IS_EXECUTABLE|IS_NEWER_THAN|IS_DIRECTORY|IS_SYMLINK|IS_ABSOLUTE|MATCHES|LESS|GREATER|EQUAL|LESS_EQUAL|GREATER_EQUAL|STRLESS|STRGREATER|STREQUAL|STRLESS_EQUAL|STRGREATER_EQUAL|VERSION_LESS|VERSION_GREATER|VERSION_EQUAL|VERSION_LESS_EQUAL|VERSION_GREATER_EQUAL|IN_LIST|PATH_EQUAL)$"))

((argument_group
  (unquoted_argument) @keyword.operator)
  (#match? @keyword.operator "^(NOT|AND|OR|COMMAND|POLICY|TARGET|TEST|DEFINED|EXISTS|IS_READABLE|IS_WRITABLE|IS_EXECUTABLE|IS_NEWER_THAN|IS_DIRECTORY|IS_SYMLINK|IS_ABSOLUTE|MATCHES|LESS|GREATER|EQUAL|LESS_EQUAL|GREATER_EQUAL|STRLESS|STRGREATER|STREQUAL|STRLESS_EQUAL|STRGREATER_EQUAL|VERSION_LESS|VERSION_GREATER|VERSION_EQUAL|VERSION_LESS_EQUAL|VERSION_GREATER_EQUAL|IN_LIST|PATH_EQUAL)$"))

(foreach_command
  arguments: (argument_list
    .
    (unquoted_argument) @variable))

((foreach_command
  arguments: (argument_list
    (_)
    (unquoted_argument) @keyword))
  (#match? @keyword "^(IN|LISTS|ITEMS|ZIP_LISTS|RANGE)$"))

; The variable that set(), unset() and option() name.
((command
  name: (identifier) @_name
  arguments: (argument_list
    .
    (unquoted_argument) @variable))
  (#match? @_name "^(set|unset|option|SET|UNSET|OPTION)$"))

; Definitions
; -----------

(function_command
  arguments: (argument_list
    (_)
    (unquoted_argument) @variable.parameter))

(macro_command
  arguments: (argument_list
    (_)
    (unquoted_argument) @variable.parameter))

(function_command
  arguments: (argument_list
    .
    (unquoted_argument) @function))

(macro_command
  arguments: (argument_list
    .
    (unquoted_argument) @function.macro))

; Variable references
; -------------------

(variable) @variable

((variable) @variable.builtin
  (#match? @variable.builtin "^(CMAKE|PROJECT)_"))

(variable_reference
  [
    "\${"
    "$ENV{"
    "$CACHE{"
    "}"
  ] @punctuation.special)

; Generator expressions
; ---------------------

; The name: the first piece of text, unless a nested expression comes first.
(generator_expression
  .
  (genex_text) @function.builtin)

(generator_expression
  [
    "$<"
    ">"
  ] @punctuation.special)

(generator_expression
  [
    ":"
    ","
  ] @punctuation.delimiter)

; Comments and punctuation
; ------------------------

[
  (line_comment)
  (bracket_comment)
] @comment

[
  "("
  ")"
] @punctuation.bracket
`,tags:`(function_definition
  (function_command
    arguments: (argument_list
      .
      (unquoted_argument) @name))) @definition.function

(macro_definition
  (macro_command
    arguments: (argument_list
      .
      (unquoted_argument) @name))) @definition.macro

(command
  name: (identifier) @name) @reference.call
`,folds:`[
  (if_statement)
  (elseif_clause)
  (else_clause)
  (foreach_loop)
  (while_loop)
  (function_definition)
  (macro_definition)
  (block_statement)
  (argument_list)
  (bracket_argument)
  (bracket_comment)
] @fold
`}},css:{wasm:"tree-sitter-css.wasm",title:"CSS",scope:"source.css",fileTypes:["css"],injectionRegex:"^css$",queries:{highlights:`; Highlights for CSS.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Selectors
; ---------

(tag_name) @tag

(class_name) @type

(id_name) @constant

(attribute_name) @attribute

(namespace_name) @module

[
  (universal_selector)
  (nesting_selector)
] @character.special

(pseudo_class_selector
  name: (class_name) @type)

(pseudo_element_selector
  name: (tag_name) @type)

(an_plus_b) @number

; Declarations
; ------------

(property_name) @property

(plain_value) @constant

; Custom property references: \`var(--gap)\`.
((plain_value) @property
  (#match? @property "^--"))

(color_value) @constant

(number_value) @number

(unicode_range) @number

(string_value) @string

(escape_sequence) @string.escape

(function_name) @function

(important) @keyword.modifier

; At-rules
; --------

[
  "@media"
  "@supports"
  "@container"
  "@layer"
  "@scope"
  "@page"
  "@keyframes"
  "@-webkit-keyframes"
  "@-moz-keyframes"
  "@-o-keyframes"
  "@charset"
  "@namespace"
  (at_keyword)
] @keyword

"@import" @keyword.import

[
  "and"
  "or"
  "not"
  "only"
  "of"
] @keyword.operator

[
  "from"
  "to"
  "selector"
] @keyword

(keyword_query) @constant

((keyword_query) @variable
  (#match? @variable "^--"))

(feature_name) @property

[
  (keyframes_name)
  (container_name)
] @label

(layer_name) @module

; Operators and punctuation
; -------------------------

[
  ">"
  "+"
  "~"
  "||"
  "-"
  "*"
  "/"
  "="
  "~="
  "|="
  "^="
  "$="
  "*="
  "<"
  "<="
  ">="
] @operator

[
  "{"
  "}"
  "("
  ")"
  "["
  "]"
] @punctuation.bracket

[
  ","
  ";"
  ":"
  "::"
  "."
  "#"
  "|"
] @punctuation.delimiter
`,folds:`[
  (block)
  (keyframe_block_list)
  (block_value)
  (comment)
] @fold
`}},diff:{wasm:"tree-sitter-diff.wasm",title:"Diff",scope:"source.diff",fileTypes:["diff","patch","debdiff","rej"],injectionRegex:"^(diff|patch|udiff)$",queries:{highlights:`; Highlights for diffs and patches.
;
; Changed lines use the @diff.plus, @diff.minus and @diff.delta captures (as
; in nvim-treesitter); a theme colors the whole line. When several patterns
; match a node, the last one wins.

; Lines
; -----

(addition) @diff.plus

(deletion) @diff.minus

(change) @diff.delta

(no_newline) @comment

; Files
; -----

(command
  "diff" @keyword)

(command
  (option) @variable.parameter)

(command
  (argument) @string.special.path)

(svn_index
  "Index:" @keyword)

(old_file
  [
    "---"
    "***"
  ] @diff.minus)

(new_file
  [
    "+++"
    "---"
  ] @diff.plus)

(old_file
  (path) @string.special.path)

(new_file
  (path) @string.special.path)

(timestamp) @comment

; Extended headers
; ----------------

[
  "index"
  "old mode"
  "new mode"
  "new file mode"
  "deleted file mode"
  "mode"
  "similarity index"
  "dissimilarity index"
  "rename from"
  "rename to"
  "rename old"
  "rename new"
  "copy from"
  "copy to"
  "GIT binary patch"
  "literal"
  "delta"
] @keyword

(index
  (hash) @constant)

(mode) @number

(percentage) @number

(rename
  (path) @string.special.path)

(copy
  (path) @string.special.path)

(binary_files) @keyword

(binary_hunk
  (size) @number)

(binary_data) @string

; Hunk headers
; ------------

(hunk_header
  "@@" @punctuation.special)

(combined_hunk_header
  "@@@" @punctuation.special)

[
  "***************"
  "****"
  "----"
] @punctuation.special

(old_lines
  "***" @punctuation.special)

(new_lines
  "---" @punctuation.special)

(range) @number

(heading) @function

(change_command) @label

(normal_hunk
  "---" @punctuation.special)

; Around the diffs
; ----------------

(separator) @punctuation.special

(signature
  "-- " @punctuation.special)

(signature
  (text) @comment)

(diffstat_file
  (path) @string.special.path)

(diffstat_file
  (number) @number)

(diffstat_file
  (added) @diff.plus)

(diffstat_file
  (removed) @diff.minus)

(diffstat_file
  (binary) @comment)

(diffstat_summary) @comment
`,folds:`[
  (file_diff)
  (hunk)
  (combined_hunk)
  (context_hunk)
  (normal_hunk)
  (binary_patch)
  (diffstat)
] @fold
`}},dockerfile:{wasm:"tree-sitter-dockerfile.wasm",title:"Dockerfile",scope:"source.dockerfile",fileTypes:["Dockerfile","dockerfile","Containerfile","containerfile"],injectionRegex:"^(dockerfile|containerfile)$",queries:{highlights:`; Highlights for Dockerfiles.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Shell-form commands are left
; to the shell grammar in injections.scm.

[
  "FROM"
  "AS"
  "RUN"
  "CMD"
  "LABEL"
  "MAINTAINER"
  "EXPOSE"
  "ENV"
  "ADD"
  "COPY"
  "ENTRYPOINT"
  "VOLUME"
  "USER"
  "WORKDIR"
  "ARG"
  "ONBUILD"
  "STOPSIGNAL"
  "HEALTHCHECK"
  "SHELL"
] @keyword

"NONE" @constant.builtin

(comment) @comment

; Images
; ------

(image_name) @type

(image_tag) @constant

(image_digest) @string.special

(image_alias) @label

; Options and names
; -----------------

(param
  "--" @property
  name: (param_name) @property)

(variable) @variable

(label_key) @property

(port) @number

(signal) @constant

; Strings
; -------

[
  (double_quoted_string)
  (single_quoted_string)
  (json_string)
] @string

[
  (escape_sequence)
  (json_escape_sequence)
  (line_continuation)
] @string.escape

; Heredocs
; --------

(heredoc_line) @string

[
  (heredoc_marker)
  (heredoc_end)
] @label

; Expansions
; ----------

(expansion
  [
    "$"
    "\${"
    "}"
  ] @punctuation.special)

(expansion
  (variable) @variable)

(expansion_operator) @operator

; Punctuation
; -----------

"=" @operator

[
  "["
  "]"
] @punctuation.bracket

"," @punctuation.delimiter
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; Shell form. The fragments of one command are injected together, so a shell
; grammar sees the command without the line continuations and comment lines
; BuildKit drops.
((shell_command
  (shell_fragment) @injection.content)
  (#set! injection.language "bash")
  (#set! injection.combined))

; RUN <<EOF bodies are scripts for the shell. COPY and ADD bodies are file
; contents of unknown type.
((run_instruction
  (heredoc_body) @injection.content)
  (#set! injection.language "bash"))
`,tags:`; Build stages and the variables a Dockerfile defines.

(from_instruction
  as: (image_alias) @name) @definition.module

(arg_pair
  name: (variable) @name) @definition.constant

(env_pair
  name: (variable) @name) @definition.constant

; FROM <stage> and COPY --from=<stage> may name an earlier stage.
(from_instruction
  (image_spec
    name: (image_name) @name)) @reference.module

(param
  name: (param_name) @_name
  value: (value) @name
  (#eq? @_name "from")) @reference.module
`,folds:`[
  (run_instruction)
  (cmd_instruction)
  (entrypoint_instruction)
  (copy_instruction)
  (add_instruction)
  (env_instruction)
  (label_instruction)
  (healthcheck_instruction)
  (json_string_array)
  (heredoc_body)
] @fold
`}},gitattributes:{wasm:"tree-sitter-gitattributes.wasm",title:"gitattributes",scope:"source.gitattributes",fileTypes:[".gitattributes","gitattributes"],injectionRegex:"^gitattributes$",queries:{highlights:`; Highlights for gitattributes files.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Patterns
; --------

[
  (pattern)
  (quoted_pattern)
] @string.special.path

[
  (wildcard)
  (bracket_expression)
] @character.special

(escape_sequence) @string.escape

(pattern
  "!" @operator)

; Attributes
; ----------

(attribute_name) @property

; Attributes git itself reads (gitattributes(5)), and the built-in \`binary\`
; macro.
((attribute_name) @property.builtin
  (#any-of? @property.builtin
    "text" "eol" "crlf" "working-tree-encoding" "ident" "filter" "diff"
    "merge" "conflict-marker-size" "whitespace" "export-ignore"
    "export-subst" "delta" "encoding" "binary"))

(attribute_value) @string

(attribute
  state: _ @operator)

"=" @operator

; Macros
; ------

"[attr]" @keyword

(macro_definition
  name: (attribute_name) @function.macro)
`,tags:`; Macro definitions (\`[attr]name ...\`) define a name that later lines use as
; an attribute.

(macro_definition
  name: (attribute_name) @name) @definition.macro
`}},gleam:{wasm:"tree-sitter-gleam.wasm",title:"Gleam",scope:"source.gleam",fileTypes:["gleam"],injectionRegex:"^gleam$",queries:{highlights:`; Highlights for Gleam.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; General
; -------

(identifier) @variable

(discard) @variable

(type_identifier) @type

(type_variable) @type

(type_hole) @variable

(constructor) @constructor

(string) @string

(escape_sequence) @string.escape

(integer) @number

(float) @number.float

(comment) @comment

[
  (doc_comment)
  (module_comment)
] @comment.documentation

; Modules
; -------

(module
  (identifier) @module)

(import
  alias: (identifier) @module)

(type
  module: (identifier) @module)

(record_pattern
  module: (identifier) @module)

; \`module.Constructor\`. A lower-case name before \`.name\` is a record or a
; module, which only the type checker can tell apart.
(field_access
  record: (identifier) @module
  field: (constructor))

(unqualified_import
  name: (identifier) @function)

(unqualified_import
  alias: (identifier) @function)

(unqualified_import
  name: (type_identifier) @constructor)

(unqualified_import
  alias: (type_identifier) @constructor)

(unqualified_import
  "type"
  name: (type_identifier) @type)

(unqualified_import
  "type"
  alias: (type_identifier) @type)

; Definitions
; -----------

(function
  name: (identifier) @function)

(constant
  name: (identifier) @constant)

(type_definition
  name: (type_identifier) @type.definition)

(type_alias
  name: (type_identifier) @type.definition)

(type_parameters
  (identifier) @type)

(variant
  name: (type_identifier) @constructor)

(parameter
  name: (identifier) @variable.parameter)

(parameter
  label: (identifier) @label)

(variant_field
  label: (identifier) @label)

(attribute
  "@" @attribute
  name: (identifier) @attribute)

; Expressions and patterns
; ------------------------

(record_pattern
  name: (type_identifier) @constructor)

(field_access
  field: (identifier) @property)

(tuple_access
  index: (integer) @property)

(call
  function: (identifier) @function.call)

(call
  function: (field_access
    field: (identifier) @function.call))

(argument
  label: (identifier) @label)

(record_pattern_argument
  label: (identifier) @label)

(bit_array_option
  name: (identifier) @function.builtin)

([
  (constructor)
  (type_identifier)
] @boolean
  (#any-of? @boolean "True" "False"))

([
  (constructor)
  (type_identifier)
] @constant.builtin
  (#eq? @constant.builtin "Nil"))

; Keywords
; --------

[
  "as"
  "const"
  "let"
  "type"
  "use"
  (opaque)
  (visibility)
] @keyword

"fn" @keyword.function

"import" @keyword.import

[
  "case"
  "if"
] @keyword.conditional

[
  "assert"
  "panic"
  "todo"
] @keyword.exception

"echo" @function.builtin

; Operators and punctuation
; -------------------------

[
  "="
  "->"
  "<-"
  "||"
  "&&"
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "<."
  "<=."
  ">."
  ">=."
  "<>"
  "|>"
  "+"
  "-"
  "*"
  "/"
  "%"
  "+."
  "-."
  "*."
  "/."
  "!"
  "|"
  ".."
  (spread)
] @operator

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "#("
  "<<"
  ">>"
] @punctuation.bracket

[
  ","
  "."
  ":"
] @punctuation.delimiter

(module
  "/" @punctuation.delimiter)
`,tags:`; Definitions
; -----------

(function
  name: (identifier) @name) @definition.function

(type_definition
  name: (type_identifier) @name) @definition.type

(type_alias
  name: (type_identifier) @name) @definition.type

(variant
  name: (type_identifier) @name) @definition.constant

(constant
  name: (identifier) @name) @definition.constant

(import
  module: (module) @name) @reference.module

; References
; ----------

(call
  function: (identifier) @name) @reference.call

(call
  function: (field_access
    field: (identifier) @name)) @reference.call

(type
  name: (type_identifier) @name) @reference.type
`,folds:`[
  (block)
  (case)
  (variants)
  (arguments)
  (parameters)
  (list)
  (tuple)
  (bit_array)
  (string)
] @fold
`}},go:{wasm:"tree-sitter-go.wasm",title:"Go",scope:"source.go",fileTypes:["go"],injectionRegex:"^(go|golang)$",queries:{highlights:`; Highlights for Go.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

(type_identifier) @type

(field_identifier) @property

(package_identifier) @module

(label_name) @label

; Comments
; --------

(comment) @comment

; Literals
; --------

(interpreted_string_literal) @string
(raw_string_literal) @string
(escape_sequence) @string.escape
(rune_literal) @character
(int_literal) @number
(imaginary_literal) @number
(float_literal) @number.float

(import_spec
  path: (_) @string.special)

(field_declaration
  tag: (_) @string.special)

; Predeclared identifiers. They can be shadowed, so they are identifiers in
; the tree and recognized here by name.
; --------------------------------------------------------------------------

((identifier) @boolean
  (#any-of? @boolean "true" "false"))

((identifier) @constant.builtin
  (#any-of? @constant.builtin "nil" "iota"))

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "any" "bool" "byte" "comparable" "complex64" "complex128" "error"
    "float32" "float64" "int" "int8" "int16" "int32" "int64" "rune"
    "string" "uint" "uint8" "uint16" "uint32" "uint64" "uintptr"))

; Conversions such as \`string(b)\` and arguments such as \`make([]int, n)\`
; put a type name in expression position.
((identifier) @type.builtin
  (#any-of? @type.builtin
    "any" "bool" "byte" "comparable" "complex64" "complex128" "error"
    "float32" "float64" "int" "int8" "int16" "int32" "int64" "rune"
    "string" "uint" "uint8" "uint16" "uint32" "uint64" "uintptr"))

; Declarations
; ------------

(package_clause
  name: (package_identifier) @module)

(import_spec
  name: (package_identifier) @module)

(function_declaration
  name: (identifier) @function)

(method_declaration
  name: (field_identifier) @function.method)

(method_elem
  name: (field_identifier) @function.method)

(parameter_declaration
  name: (identifier) @variable.parameter)

(variadic_parameter_declaration
  name: (identifier) @variable.parameter)

(type_parameter_declaration
  name: (identifier) @type)

(const_spec
  name: (identifier) @constant)

; Calls
; -----

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (selector_expression
    field: (field_identifier) @function.method.call))

(call_expression
  function: (index_expression
    operand: (identifier) @function.call))

(call_expression
  function: (index_expression
    operand: (selector_expression
      field: (field_identifier) @function.method.call)))

((call_expression
  function: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "append" "cap" "clear" "close" "complex" "copy" "delete" "imag" "len"
    "make" "max" "min" "new" "panic" "print" "println" "real" "recover"))

; Composite literal keys are usually struct fields.
(keyed_element
  key: (identifier) @property)

; Keywords
; --------

[
  "const"
  "var"
  "import"
  "package"
  "default"
  "range"
  "goto"
] @keyword

(fallthrough_statement) @keyword

[
  "type"
  "struct"
  "interface"
  "map"
  "chan"
] @keyword.type

"func" @keyword.function

"return" @keyword.return

[
  "go"
  "select"
] @keyword.coroutine

"defer" @keyword.exception

[
  "if"
  "else"
  "switch"
  "case"
] @keyword.conditional

[
  "for"
  "break"
  "continue"
] @keyword.repeat

; \`.(type)\` in a type switch
(type_switch_statement
  "type" @keyword)

; Operators
; ---------

[
  "+" "-" "*" "/" "%"
  "&" "|" "^" "<<" ">>" "&^"
  "+=" "-=" "*=" "/=" "%="
  "&=" "|=" "^=" "<<=" ">>=" "&^="
  "&&" "||" "!"
  "<-" "++" "--"
  "==" "!=" "<" "<=" ">" ">="
  "=" ":="
  "~"
  "..."
] @operator

; Punctuation
; -----------

[
  "(" ")"
  "[" "]"
  "{" "}"
] @punctuation.bracket

[
  "," ";" "." ":"
] @punctuation.delimiter
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; regexp.MustCompile(\`...\`), regexp.Compile("...") and friends
(call_expression
  function: (selector_expression
    operand: (identifier) @_package
    field: (field_identifier) @_function)
  arguments: (argument_list
    .
    [
      (raw_string_literal
        (string_content) @injection.content)
      (interpreted_string_literal
        (string_content) @injection.content)
    ])
  (#eq? @_package "regexp")
  (#any-of? @_function "Compile" "CompilePOSIX" "MatchString" "MustCompile" "MustCompilePOSIX")
  (#set! injection.language "regex"))
`,locals:`; Scopes
; ------

[
  (source_file)
  (function_declaration)
  (method_declaration)
  (func_literal)
  (block)
  (if_statement)
  (for_statement)
  (expression_switch_statement)
  (type_switch_statement)
  (expression_case)
  (type_case)
  (default_case)
  (communication_case)
] @local.scope

; Definitions
; -----------

(parameter_declaration
  name: (identifier) @local.definition.parameter)

(variadic_parameter_declaration
  name: (identifier) @local.definition.parameter)

(type_parameter_declaration
  name: (identifier) @local.definition.type)

(function_declaration
  name: (identifier) @local.definition.function)

(type_spec
  name: (type_identifier) @local.definition.type)

(type_alias
  name: (type_identifier) @local.definition.type)

(const_spec
  name: (identifier) @local.definition.constant)

(var_spec
  name: (identifier) @local.definition.var)

(short_var_declaration
  left: (expression_list
    (identifier) @local.definition.var))

(range_clause
  left: (expression_list
    (identifier) @local.definition.var))

(receive_statement
  left: (expression_list
    (identifier) @local.definition.var))

(type_switch_statement
  alias: (expression_list
    (identifier) @local.definition.var))

(import_spec
  name: (package_identifier) @local.definition.namespace)

(labeled_statement
  label: (label_name) @local.definition.label)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
`,tags:`(function_declaration
  name: (identifier) @name) @definition.function

(method_declaration
  name: (field_identifier) @name) @definition.method

(method_elem
  name: (field_identifier) @name) @definition.interface

(type_spec
  name: (type_identifier) @name
  type: (struct_type)) @definition.class

(type_spec
  name: (type_identifier) @name
  type: (interface_type)) @definition.interface

(type_spec
  name: (type_identifier) @name) @definition.type

(type_alias
  name: (type_identifier) @name) @definition.type

(field_declaration
  name: (field_identifier) @name) @definition.field

(package_clause
  name: (package_identifier) @name) @definition.module

(const_spec
  name: (identifier) @name) @definition.constant

(call_expression
  function: [
    (identifier) @name
    (selector_expression
      field: (field_identifier) @name)
    (index_expression
      operand: [
        (identifier) @name
        (selector_expression
          field: (field_identifier) @name)
      ])
  ]) @reference.call

(type_identifier) @name @reference.type
`,folds:`[
  (block)
  (import_spec_list)
  (var_spec_list)
  (const_declaration)
  (type_declaration)
  (field_declaration_list)
  (interface_type)
  (literal_value)
  (expression_switch_statement)
  (type_switch_statement)
  (select_statement)
  (expression_case)
  (type_case)
  (default_case)
  (communication_case)
  (parameter_list)
  (argument_list)
  (raw_string_literal)
] @fold
`}},html:{wasm:"tree-sitter-html.wasm",title:"HTML",scope:"text.html.basic",fileTypes:["html","htm","shtml"],injectionRegex:"^html?$",queries:{highlights:`; Highlights for HTML.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

(doctype) @keyword.directive

"doctype" @keyword

; Elements

[
  (tag_name)
  (erroneous_end_tag_name)
] @tag

(attribute_name) @tag.attribute

[
  (attribute_value)
  (quoted_attribute_value)
] @string

(entity) @string.escape

; Punctuation

[
  "<"
  ">"
  "</"
  "/>"
  "<!"
] @punctuation.bracket

"=" @punctuation.delimiter
`,injections:`; Injections for HTML: CSS in <style> and style="", TypeScript in <script>
; and on* event handler attributes, JSON in JSON-typed <script>s.
;
; Type values are matched in lowercase, as they are written in practice.

; <style>
(style_element
  (raw_text) @injection.content
  (#set! injection.language "css"))

; <script> with no type attribute. Attributes always follow whitespace, so
; \`data-type=\` does not count as a type.
(script_element
  (start_tag) @_start
  (raw_text) @injection.content
  (#not-match? @_start "\\\\s[tT][yY][pP][eE]\\\\s*=")
  (#set! injection.language "typescript"))

; <script type="module">, <script type="text/javascript">, ...
(script_element
  (start_tag
    (attribute
      name: (attribute_name) @_name
      value: [
        (attribute_value) @_type
        (quoted_attribute_value
          (attribute_value) @_type)
      ]))
  (raw_text) @injection.content
  (#match? @_name "^[tT][yY][pP][eE]$")
  (#match? @_type "^(module|(text|application)/((x-)?(java|ecma)script|typescript|babel|jsx)(;.*)?)$")
  (#set! injection.language "typescript"))

; <script type="application/json">, "application/ld+json", "importmap",
; "speculationrules"
(script_element
  (start_tag
    (attribute
      name: (attribute_name) @_name
      value: [
        (attribute_value) @_type
        (quoted_attribute_value
          (attribute_value) @_type)
      ]))
  (raw_text) @injection.content
  (#match? @_name "^[tT][yY][pP][eE]$")
  (#match? @_type "^(importmap|speculationrules|application/([a-z.+-]+\\\\+)?json)$")
  (#set! injection.language "json"))

; style="color: red". The CSS grammar accepts declarations at the top level.
(attribute
  name: (attribute_name) @_name
  value: [
    (attribute_value) @injection.content
    (quoted_attribute_value
      (attribute_value) @injection.content)
  ]
  (#match? @_name "^[sS][tT][yY][lL][eE]$")
  (#set! injection.language "css"))

; onclick="go()" and other event handlers.
(attribute
  name: (attribute_name) @_name
  value: [
    (attribute_value) @injection.content
    (quoted_attribute_value
      (attribute_value) @injection.content)
  ]
  (#match? @_name "^[oO][nN][a-zA-Z]+$")
  (#set! injection.language "typescript"))
`,folds:`[
  (element)
  (script_element)
  (style_element)
  (comment)
] @fold
`}},java:{wasm:"tree-sitter-java.wasm",title:"Java",scope:"source.java",fileTypes:["java"],injectionRegex:"^java$",queries:{highlights:`; Highlights for Java.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

(this) @variable.builtin

(super) @variable.builtin

; Names by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

; Types
; -----

(type_identifier) @type

(primitive_type) @type.builtin

(void_type) @type.builtin

((type_identifier) @type.builtin
  (#eq? @type.builtin "var"))

(class_declaration
  name: (identifier) @type)

(record_declaration
  name: (identifier) @type)

(enum_declaration
  name: (identifier) @type)

(interface_declaration
  name: (identifier) @type)

(annotation_type_declaration
  name: (identifier) @type)

; Methods and constructors
; ------------------------

(method_declaration
  name: (identifier) @function.method)

(annotation_type_element_declaration
  name: (identifier) @function.method)

(method_invocation
  name: (identifier) @function.method.call)

(method_reference
  name: (identifier) @function.method)

(constructor_declaration
  name: (identifier) @constructor)

(compact_constructor_declaration
  name: (identifier) @constructor)

(explicit_constructor_invocation
  constructor: (_) @constructor)

(object_creation_expression
  type: (type_identifier) @constructor)

(object_creation_expression
  type: (generic_type
    type: (type_identifier) @constructor))

(object_creation_expression
  type: (scoped_type_identifier
    name: (type_identifier) @constructor))

; Variables, fields and parameters
; --------------------------------

(field_declaration
  declarator: (variable_declarator
    name: (identifier) @property))

(field_access
  field: (identifier) @property)

(formal_parameter
  name: (identifier) @variable.parameter)

(spread_parameter
  name: (identifier) @variable.parameter)

(catch_formal_parameter
  name: (identifier) @variable.parameter)

(lambda_expression
  parameters: (identifier) @variable.parameter)

(inferred_parameters
  (identifier) @variable.parameter)

(element_value_pair
  key: (identifier) @variable.member)

(enum_constant
  name: (identifier) @constant)

((field_access
  field: (identifier) @constant)
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

((variable_declarator
  name: (identifier) @constant)
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

; Annotations, packages and labels
; --------------------------------

; Dotted names outside expressions (packages, imports, modules, annotation
; names) are scoped_identifiers. Their parts are packages or modules, except
; for a capitalized last part, which names a type.

(package_declaration
  name: (identifier) @module)

(import_declaration
  [
    name: (identifier)
    module: (identifier)
  ] @module)

(module_declaration
  name: (identifier) @module)

(_
  [
    module: (identifier)
    package: (identifier)
  ] @module)

(scoped_identifier
  [
    scope: (identifier)
    name: (identifier)
  ] @module)

((scoped_identifier
  name: (identifier) @type)
  (#match? @type "^[A-Z]"))

((scoped_identifier
  name: (identifier) @constant)
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

(annotation
  "@" @attribute
  name: (identifier) @attribute)

(annotation
  "@" @attribute
  name: (scoped_identifier
    name: (identifier) @attribute))

(annotation_type_declaration
  "@" @keyword.type)

(asterisk) @character.special

(labeled_statement
  label: (identifier) @label)

(break_statement
  label: (identifier) @label)

(continue_statement
  label: (identifier) @label)

; Literals
; --------

(string_literal) @string

(text_block) @string

(escape_sequence) @string.escape

(character_literal) @character

(integer_literal) @number

(floating_point_literal) @number.float

[
  (true)
  (false)
] @boolean

(null_literal) @constant.builtin

(underscore_pattern) @variable.builtin

; Comments
; --------

[
  (line_comment)
  (block_comment)
] @comment

((block_comment) @comment.documentation
  (#match? @comment.documentation "^/[*][*][^*/]"))

((line_comment) @comment.documentation
  (#match? @comment.documentation "^///"))

; Keywords
; --------

[
  "assert"
  "default"
  "extends"
  "implements"
  "permits"
  "package"
  "to"
  "with"
  "when"
] @keyword

[
  "class"
  "record"
  "enum"
  "interface"
] @keyword.type

[
  "abstract"
  "final"
  "native"
  "non-sealed"
  "private"
  "protected"
  "public"
  "sealed"
  "static"
  "strictfp"
  "synchronized"
  "transient"
  "volatile"
  "open"
  "value"
] @keyword.modifier

(requires_modifier) @keyword.modifier

[
  "import"
  "module"
  "requires"
  "exports"
  "opens"
  "uses"
  "provides"
] @keyword.import

"new" @keyword.operator

"instanceof" @keyword.operator

[
  "return"
  "yield"
] @keyword.return

[
  "if"
  "else"
  "switch"
  "case"
] @keyword.conditional

[
  "for"
  "while"
  "do"
  "break"
  "continue"
] @keyword.repeat

[
  "try"
  "catch"
  "finally"
  "throw"
  "throws"
] @keyword.exception

(wildcard
  [
    "extends"
    "super"
  ] @keyword)

(class_literal
  "class" @keyword)

; Operators
; ---------

[
  "+" "-" "*" "/" "%" "++" "--" "!" "~" "&" "|" "^" "<<" ">>" ">>>"
  "&&" "||" "==" "!=" "<" "<=" ">" ">=" "=" "+=" "-=" "*=" "/=" "%="
  "&=" "|=" "^=" "<<=" ">>=" ">>>=" "->" "::" "?"
] @operator

(wildcard
  "?" @character.special)

; Punctuation
; -----------

[
  "(" ")" "[" "]" "{" "}"
] @punctuation.bracket

(type_arguments
  [
    "<"
    ">"
  ] @punctuation.bracket)

(type_parameters
  [
    "<"
    ">"
  ] @punctuation.bracket)

[
  ";" "," "." ":" "..."
] @punctuation.delimiter

(ternary_expression
  ":" @operator)
`,injections:`([
  (line_comment)
  (block_comment)
] @injection.content
  (#set! injection.language "comment"))

; Javadoc
((block_comment) @injection.content
  (#match? @injection.content "^/[*][*][^*/]")
  (#set! injection.language "javadoc"))
`,locals:`; Scopes
; ------

[
  (program)
  (class_body)
  (interface_body)
  (enum_body)
  (annotation_type_body)
  (block)
  (method_declaration)
  (constructor_declaration)
  (compact_constructor_declaration)
  (record_declaration)
  (lambda_expression)
  (for_statement)
  (enhanced_for_statement)
  (catch_clause)
  (try_with_resources_statement)
  (switch_rule)
  (switch_block_statement_group)
] @local.scope

; Definitions
; -----------

(local_variable_declaration
  declarator: (variable_declarator
    name: (identifier) @local.definition.var))

(field_declaration
  declarator: (variable_declarator
    name: (identifier) @local.definition.field))

(formal_parameter
  name: (identifier) @local.definition.parameter)

(spread_parameter
  name: (identifier) @local.definition.parameter)

(catch_formal_parameter
  name: (identifier) @local.definition.parameter)

(lambda_expression
  parameters: (identifier) @local.definition.parameter)

(inferred_parameters
  (identifier) @local.definition.parameter)

(enhanced_for_statement
  name: (identifier) @local.definition.var)

(resource
  name: (identifier) @local.definition.var)

(type_pattern
  name: (identifier) @local.definition.var)

(instanceof_expression
  name: (identifier) @local.definition.var)

(method_declaration
  name: (identifier) @local.definition.method)

(type_parameter
  name: (type_identifier) @local.definition.type)

; References
; ----------

(identifier) @local.reference
`,tags:`(class_declaration
  name: (identifier) @name) @definition.class

(record_declaration
  name: (identifier) @name) @definition.class

(enum_declaration
  name: (identifier) @name) @definition.enum

(interface_declaration
  name: (identifier) @name) @definition.interface

(annotation_type_declaration
  name: (identifier) @name) @definition.interface

(method_declaration
  name: (identifier) @name) @definition.method

(constructor_declaration
  name: (identifier) @name) @definition.constructor

(compact_constructor_declaration
  name: (identifier) @name) @definition.constructor

(module_declaration
  name: (_) @name) @definition.module

(method_invocation
  name: (identifier) @name
  arguments: (argument_list) @reference.call)

(object_creation_expression
  type: [
    (type_identifier) @name
    (generic_type
      type: (type_identifier) @name)
    (scoped_type_identifier
      name: (type_identifier) @name)
  ]) @reference.class

(superclass
  [
    (type_identifier) @name
    (generic_type
      type: (type_identifier) @name)
  ]) @reference.class

(super_interfaces
  (type_list
    [
      (type_identifier) @name
      (generic_type
        type: (type_identifier) @name)
    ])) @reference.implementation

(extends_interfaces
  (type_list
    [
      (type_identifier) @name
      (generic_type
        type: (type_identifier) @name)
    ])) @reference.interface
`,folds:`[
  (class_body)
  (interface_body)
  (enum_body)
  (annotation_type_body)
  (module_body)
  (block)
  (switch_block)
  (array_initializer)
  (element_value_array_initializer)
  (argument_list)
  (formal_parameters)
  (text_block)
  (block_comment)
] @fold
`}},json:{wasm:"tree-sitter-json.wasm",title:"JSON",scope:"source.json",fileTypes:["json","jsonc","jsonl"],injectionRegex:"^jsonc?$",queries:{highlights:`; Highlights for JSON.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(string) @string

(pair
  key: (string) @property)

(escape_sequence) @string.escape

(number) @number

[
  (true)
  (false)
] @boolean

(null) @constant.builtin

(comment) @comment

[
  "{"
  "}"
  "["
  "]"
] @punctuation.bracket

[
  ":"
  ","
] @punctuation.delimiter
`,folds:`[
  (object)
  (array)
] @fold
`}},just:{wasm:"tree-sitter-just.wasm",title:"Justfile",scope:"source.just",fileTypes:["just","justfile","Justfile",".justfile",".Justfile","JUSTFILE"],injectionRegex:"^(just|justfile)$",queries:{highlights:`; Highlights for justfiles.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Recipe bodies are left to the
; shell (or the shebang's interpreter) in injections.scm.

(comment) @comment

; Keywords
; --------

[
  "alias"
  "export"
  "unexport"
  "eager"
  "set"
] @keyword

[
  "import"
  "mod"
] @keyword.import

[
  "if"
  "else"
] @keyword.conditional

"assert" @keyword

(import
  optional: "?" @keyword.modifier)

(module
  optional: "?" @keyword.modifier)

(boolean) @boolean

; Names
; -----

(identifier) @variable

(assignment
  name: (identifier) @variable)

(export
  name: (identifier) @variable)

(unexport
  name: (identifier) @variable)

(setting
  name: (identifier) @property)

(module
  name: (identifier) @module)

(module_path
  (identifier) @module
  .
  "::")

; just's constants: HEX, PATH_SEP, and the terminal styles (BOLD, RED, ...).
((identifier) @constant.builtin
  (#any-of? @constant.builtin
    "HEX" "HEXLOWER" "HEXUPPER" "PATH_SEP" "PATH_VAR_SEP" "CLEAR" "NORMAL"
    "BOLD" "ITALIC" "UNDERLINE" "INVERT" "HIDE" "STRIKETHROUGH" "BLACK" "RED"
    "GREEN" "YELLOW" "BLUE" "MAGENTA" "CYAN" "WHITE" "BG_BLACK" "BG_RED"
    "BG_GREEN" "BG_YELLOW" "BG_BLUE" "BG_MAGENTA" "BG_CYAN" "BG_WHITE"))

; Recipes
; -------

(recipe_header
  name: (identifier) @function)

(recipe_header
  quiet: "@" @punctuation.special)

(parameter
  name: (identifier) @variable.parameter)

(parameter
  export: "$" @punctuation.special)

(variadic_parameter
  kind: _ @operator)

(dependency
  recipe: (identifier) @function.call)

(dependency
  recipe: (module_path
    (identifier) @function.call .))

(dependency
  mapped: "*" @operator)

(starred_argument
  "*" @operator)

(alias
  name: (identifier) @function)

(alias
  target: (identifier) @function.call)

(alias
  target: (module_path
    (identifier) @function.call .))

(shebang) @comment

(prefix) @punctuation.special

; Functions
; ---------

(function_definition
  name: (identifier) @function)

(function_parameters
  (identifier) @variable.parameter)

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (identifier) @function.builtin
  (#any-of? @function.builtin
    "absolute_path" "append" "arch" "blake3" "blake3_file" "bool"
    "cache_directory" "canonicalize" "capitalize" "choose" "clean"
    "config_directory" "config_local_directory" "data_directory"
    "data_local_directory" "datetime" "datetime_utc" "encode_uri_component"
    "env" "env_var" "env_var_or_default" "error" "executable_directory"
    "extension" "file_name" "file_stem" "home_directory"
    "invocation_directory" "invocation_directory_native" "is_dependency"
    "join" "join_list" "just_executable" "just_pid" "just_version" "justfile"
    "justfile_directory" "kebabcase" "len" "lowercamelcase" "lowercase"
    "module_directory" "module_file" "module_path" "num_cpus" "num_jobs" "os"
    "os_family" "parent_directory" "path_exists" "prepend" "quote" "read"
    "recipe_name" "replace" "replace_regex" "require" "runtime_directory"
    "semver_matches" "sha256" "sha256_file" "shell" "shoutykebabcase"
    "shoutysnakecase" "show" "snakecase" "source_directory" "source_file"
    "split" "style" "titlecase" "trim" "trim_end" "trim_end_match"
    "trim_end_matches" "trim_start" "trim_start_match" "trim_start_matches"
    "uppercamelcase" "uppercase" "uuid" "which" "without_extension"))

; Attributes
; ----------

(attribute
  name: (identifier) @attribute)

(keyword_argument
  name: (identifier) @property)

; Strings
; -------

[
  (string)
  (format_string)
] @string

(escape_sequence) @string.escape

(backtick) @string.special

(import
  path: (string) @string.special.path)

(module
  path: (string) @string.special.path)

; Operators and punctuation
; -------------------------

[
  ":="
  "="
  "=="
  "!="
  "=~"
  "!~"
  "+"
  "++"
  "/"
  "!"
  "&&"
  "||"
] @operator

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ","
  ":"
  "::"
] @punctuation.delimiter

(interpolation
  [
    "{{"
    "}}"
  ] @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; Backticks run in the shell.
((backtick
  (command) @injection.content)
  (#set! injection.language "bash"))

; Each line of a recipe without a shebang is run by the shell on its own, so
; each is injected on its own. Interpolations and the \`@\`/\`-\` prefix are left
; out. A \`set shell\` or \`[script]\` recipe is still read as shell.
((recipe_line) @injection.content
  (#set! injection.language "bash"))

; A shebang recipe's body is one script. Its shebang names the interpreter;
; the body, less the shebang and interpolations, is injected as a whole.
((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ](ba|z|da|k)?sh( |$)")
  (#set! injection.language "bash"))

((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ](python[0-9.]*|uv run.*|pypy[0-9.]*)( |$)")
  (#set! injection.language "python"))

((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ](node|deno|bun|tsx|ts-node)( |$)")
  (#set! injection.language "typescript"))

((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ]ruby( |$)")
  (#set! injection.language "ruby"))

((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ](lua|luajit)[0-9.]*( |$)")
  (#set! injection.language "lua"))

((recipe_body
  (shebang) @_shebang) @injection.content
  (#match? @_shebang "^#!.*[/ ]nix-shell( |$)")
  (#set! injection.language "bash"))
`,tags:`; Recipes, variables, functions and modules a justfile defines, and the
; recipes and functions it refers to.

(recipe
  (recipe_header
    name: (identifier) @name)) @definition.function

(alias
  name: (identifier) @name) @definition.function

(function_definition
  name: (identifier) @name) @definition.function

(assignment
  name: (identifier) @name) @definition.constant

(export
  name: (identifier) @name) @definition.constant

(module
  name: (identifier) @name) @definition.module

(dependency
  recipe: (identifier) @name) @reference.call

(dependency
  recipe: (module_path
    (identifier) @name .)) @reference.call

(alias
  target: (identifier) @name) @reference.call

(call_expression
  function: (identifier) @name) @reference.call
`,folds:`[
  (recipe)
  (if_expression)
  (block)
  (arguments)
  (list)
] @fold
`}},kdl:{wasm:"tree-sitter-kdl.wasm",title:"KDL",scope:"source.kdl",fileTypes:["kdl"],injectionRegex:"^kdl$",queries:{highlights:`; Highlights for KDL.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; Values
; ------

; A bare identifier in value position is a string.
[
  (identifier)
  (string)
  (raw_string)
] @string

(escape_sequence) @string.escape

(number) @number

(boolean) @boolean

(null) @constant.builtin

; Names
; -----

(node
  name: (_) @tag)

(property
  key: (_) @property)

(type
  (_) @type)

; Punctuation
; -----------

[
  "{"
  "}"
  "("
  ")"
] @punctuation.bracket

"=" @operator

";" @punctuation.delimiter

"\\\\" @punctuation.special

; Comments
; --------

[
  (line_comment)
  (block_comment)
] @comment

; \`/-\` comments out what follows it. The innermost capture wins, so the
; element's own names and values are captured as well, down to the entries
; of a commented-out node. Deeper than that (escapes, nodes inside a
; commented-out children block) keep their colors.

(slashdash) @comment

[
  (node
    (slashdash))
  (argument
    (slashdash))
  (property
    (slashdash))
  (children
    (slashdash))
] @comment

(node
  (slashdash)
  [
    name: (_) @comment
    type: (type
      (_) @comment)
    (argument
      type: (type
        (_) @comment)?
      value: (_) @comment)
    (property
      key: (_) @comment
      type: (type
        (_) @comment)?
      value: (_) @comment)
  ])

(argument
  (slashdash)
  type: (type
    (_) @comment)?
  value: (_) @comment)

(property
  (slashdash)
  key: (_) @comment
  type: (type
    (_) @comment)?
  value: (_) @comment)

(children
  (slashdash)
  [
    "{" @comment
    "}" @comment
    (node
      name: (_) @comment)
  ])
`,folds:`[
  (children)
  (block_comment)
  (string)
  (raw_string)
] @fold
`}},lua:{wasm:"tree-sitter-lua.wasm",title:"Lua",scope:"source.lua",fileTypes:["lua"],injectionRegex:"^lua$",queries:{highlights:`; Highlights for Lua.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Names by convention
; -------------------

((identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

((identifier) @variable.builtin
  (#any-of? @variable.builtin "_G" "_ENV" "_VERSION" "self"))

((identifier) @module.builtin
  (#any-of? @module.builtin
    "coroutine" "debug" "io" "math" "os" "package" "string" "table" "utf8"))

; Fields, parameters and declarations
; -----------------------------------

(dot_index_expression
  field: (identifier) @property)

(field
  name: (identifier) @property)

(parameters
  name: (identifier) @variable.parameter)

(vararg_parameter
  name: (identifier) @variable.parameter)

(attribute
  "<" @punctuation.special
  name: (identifier) @attribute
  ">" @punctuation.special)

(label_statement
  name: (identifier) @label)

(goto_statement
  label: (identifier) @label)

; Functions
; ---------

(function_declaration
  name: (identifier) @function)

(function_declaration
  name: (dot_index_expression
    field: (identifier) @function))

(function_declaration
  name: (method_index_expression
    method: (identifier) @function.method))

(local_function_declaration
  name: (identifier) @function)

(global_function_declaration
  name: (identifier) @function)

(assignment_statement
  left: (variable_list
    .
    name: [
      (identifier) @function
      (dot_index_expression
        field: (identifier) @function)
    ])
  right: (expression_list
    .
    value: (function_definition)))

(local_variable_declaration
  .
  name: (identifier) @function
  value: (expression_list
    .
    value: (function_definition)))

(field
  name: (identifier) @function
  value: (function_definition))

(function_call
  name: [
    (identifier) @function.call
    (dot_index_expression
      field: (identifier) @function.call)
    (method_index_expression
      method: (identifier) @function.method.call)
  ])

(function_call
  name: (identifier) @function.builtin
  (#any-of? @function.builtin
    "assert" "collectgarbage" "dofile" "error" "getmetatable" "ipairs" "load"
    "loadfile" "next" "pairs" "pcall" "print" "rawequal" "rawget" "rawlen"
    "rawset" "require" "select" "setmetatable" "tonumber" "tostring" "type"
    "warn" "xpcall" "getfenv" "setfenv" "loadstring" "module" "unpack"))

; Metamethods
((identifier) @function.builtin
  (#any-of? @function.builtin
    "__add" "__sub" "__mul" "__div" "__mod" "__pow" "__unm" "__idiv" "__band"
    "__bor" "__bxor" "__shl" "__shr" "__bnot" "__concat" "__len" "__eq" "__lt"
    "__le" "__index" "__newindex" "__call" "__tostring" "__name" "__close"
    "__gc" "__mode" "__metatable" "__pairs"))

; Literals
; --------

(nil) @constant.builtin

[
  (true)
  (false)
] @boolean

(number) @number

(string) @string

(escape_sequence) @string.escape

(vararg_expression) @variable.builtin

(vararg_parameter
  "..." @variable.builtin)

(comment) @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^---[^-]"))

; Keywords
; --------

[
  "local"
  "global"
] @keyword

(wildcard) @character.special

"function" @keyword.function

"return" @keyword.return

[
  "if"
  "then"
  "elseif"
  "else"
] @keyword.conditional

[
  "for"
  "while"
  "repeat"
  "until"
  "in"
] @keyword.repeat

(break_statement) @keyword.repeat

[
  "do"
  "end"
  "goto"
] @keyword

[
  "and"
  "or"
  "not"
] @keyword.operator

; Operators and punctuation
; -------------------------

(binary_expression
  operator: _ @operator)

(unary_expression
  operator: _ @operator)

(binary_expression
  operator: [
    "and"
    "or"
  ] @keyword.operator)

(unary_expression
  operator: "not" @keyword.operator)

"=" @operator

[
  ";"
  ":"
  "::"
  ","
  "."
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; \`load("...")\` and \`loadstring("...")\` take Lua source.
(function_call
  name: (identifier) @_name
  (#any-of? @_name "load" "loadstring")
  arguments: (arguments
    .
    (string
      content: (string_content) @injection.content))
  (#set! injection.language "lua"))
`,locals:`; Scopes
; ------

[
  (chunk)
  (do_statement)
  (while_statement)
  (repeat_statement)
  (if_statement)
  (elseif_statement)
  (else_statement)
  (for_statement)
  (function_declaration)
  (local_function_declaration)
  (global_function_declaration)
  (function_definition)
] @local.scope

; Definitions
; -----------

(local_variable_declaration
  name: (identifier) @local.definition.var)

(local_function_declaration
  name: (identifier) @local.definition.function)

(for_numeric_clause
  name: (identifier) @local.definition.var)

(for_generic_clause
  (name_list
    name: (identifier) @local.definition.var))

(parameters
  name: (identifier) @local.definition.parameter)

(vararg_parameter
  name: (identifier) @local.definition.parameter)

(label_statement
  name: (identifier) @local.definition.label)

; References
; ----------

(identifier) @local.reference
`,tags:`(function_declaration
  name: [
    (identifier) @name
    (dot_index_expression
      field: (identifier) @name)
  ]) @definition.function

(function_declaration
  name: (method_index_expression
    method: (identifier) @name)) @definition.method

(local_function_declaration
  name: (identifier) @name) @definition.function

(global_function_declaration
  name: (identifier) @name) @definition.function

(assignment_statement
  left: (variable_list
    .
    name: [
      (identifier) @name
      (dot_index_expression
        field: (identifier) @name)
    ])
  right: (expression_list
    .
    value: (function_definition))) @definition.function

(local_variable_declaration
  .
  name: (identifier) @name
  value: (expression_list
    .
    value: (function_definition))) @definition.function

(field
  name: (identifier) @name
  value: (function_definition)) @definition.function

(function_call
  name: [
    (identifier) @name
    (dot_index_expression
      field: (identifier) @name)
    (method_index_expression
      method: (identifier) @name)
  ]) @reference.call
`,folds:`[
  (do_statement)
  (while_statement)
  (repeat_statement)
  (if_statement)
  (elseif_statement)
  (else_statement)
  (for_statement)
  (function_declaration)
  (local_function_declaration)
  (global_function_declaration)
  (function_definition)
  (table_constructor)
  (arguments)
  (string)
  (comment)
] @fold
`}},make:{wasm:"tree-sitter-make.wasm",title:"Makefile (GNU make)",scope:"source.make",fileTypes:["mk","mak","make","gmk","Makefile","makefile","GNUmakefile","Kbuild"],injectionRegex:"^(make|makefile|gmake|mk)$",queries:{highlights:`; Highlights for GNU makefiles.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Recipe lines are left to the
; shell in injections.scm.

(comment) @comment

; Keywords
; --------

[
  "define"
  "endef"
  "undefine"
  "export"
  "unexport"
  "override"
  "private"
  "vpath"
] @keyword

[
  "include"
  "-include"
  "sinclude"
  "load"
  "-load"
] @keyword.import

[
  "ifeq"
  "ifneq"
  "ifdef"
  "ifndef"
  "else"
  "endif"
] @keyword.conditional

; Rules
; -----

(targets
  (word) @function)

; .PHONY, .SUFFIXES, .DEFAULT, .SECONDEXPANSION and the rest.
((targets
  (word) @function.builtin)
  (#match? @function.builtin "^\\\\.[A-Z_]+$"))

(target_pattern
  (word) @string.special.path)

(prerequisites
  (word) @string.special.path)

(prefix) @punctuation.special

; Variables
; ---------

(variable_assignment
  name: (word) @variable)

(define_directive
  name: (word) @variable)

(undefine_directive
  name: (word) @variable)

(export_directive
  variables: (word) @variable)

(unexport_directive
  variables: (word) @variable)

(ifdef_directive
  variable: (word) @variable)

(variable_name) @variable

; Variables make sets itself.
((variable_name) @variable.builtin
  (#any-of? @variable.builtin
    "MAKE" "MAKECMDGOALS" "MAKEFILE_LIST" "MAKEFLAGS" "MAKELEVEL" "MAKEOVERRIDES"
    "MAKE_HOST" "MAKE_RESTARTS" "MAKE_TERMERR" "MAKE_TERMOUT" "MAKE_VERSION"
    "MFLAGS" "CURDIR" "SHELL" ".DEFAULT_GOAL" ".FEATURES" ".INCLUDE_DIRS"
    ".LOADED" ".RECIPEPREFIX" ".SHELLFLAGS" ".SHELLSTATUS" ".VARIABLES"
    "SUFFIXES" "VPATH" "GPATH" "MAKESHELL" "MAKEFILES"))

(automatic_variable) @variable.builtin

; $(@D), $(<F) and the like, written as references.
((variable_reference
  name: (variable_name) @variable.builtin)
  (#match? @variable.builtin "^[@<^+?*%|][DF]?$"))

(function_name) @function.builtin

; The function \`$(call ...)\` calls.
(function_call
  function: (function_name) @_call
  .
  argument: (text) @function.call
  (#eq? @_call "call"))

(escape_sequence) @string.escape

(string) @string

(vpath_directive
  [
    pattern: (word)
    directory: (word)
  ] @string.special.path)

(include_directive
  path: (word) @string.special.path)

(load_directive
  path: (word) @string.special.path)

; Operators and punctuation
; -------------------------

(variable_assignment
  operator: _ @operator)

(define_directive
  operator: _ @operator)

(rule
  operator: _ @punctuation.delimiter)

(target_variable
  [
    ":"
    "::"
  ] @punctuation.delimiter)

[
  ";"
  "|"
] @punctuation.delimiter

(rule
  ":" @punctuation.delimiter)

(variable_reference
  [
    ":"
    "="
  ] @operator)

[
  "("
  ")"
  "{"
  "}"
] @punctuation.bracket

","  @punctuation.delimiter

[
  "$("
  "\${"
  "$$("
  "$\${"
] @punctuation.special

(variable_reference
  [
    ")"
    "}"
  ] @punctuation.special)

(function_call
  [
    ")"
    "}"
  ] @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; Each recipe line is run by the shell on its own. References, \`$$\` and the
; \`@\`/\`-\`/\`+\` prefix are left out of the injected text.
((recipe_line) @injection.content
  (#set! injection.language "bash"))

; $(shell command) and NAME != command
((function_call
  function: (function_name) @_function
  argument: (text) @injection.content)
  (#eq? @_function "shell")
  (#set! injection.language "bash"))

((variable_assignment
  operator: "!="
  value: (text) @injection.content)
  (#set! injection.language "bash"))
`,tags:`; Targets, variables and defines a makefile defines, and the variables and
; \`$(call ...)\`ed defines it refers to.

(rule
  targets: (targets
    (word) @name)) @definition.function

(variable_assignment
  name: (word) @name) @definition.constant

(define_directive
  name: (word) @name) @definition.macro

(variable_reference
  name: (variable_name) @name) @reference.constant

(function_call
  function: (function_name) @_call
  .
  argument: (text) @name
  (#eq? @_call "call")) @reference.call
`,folds:`[
  (rule)
  (conditional)
  (define_directive)
] @fold
`}},meson:{wasm:"tree-sitter-meson.wasm",title:"Meson",scope:"source.meson",fileTypes:["meson.build","meson.options","meson_options.txt"],injectionRegex:"^meson$",queries:{highlights:`; Highlights for Meson build definitions (meson.build, meson.options).
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Keywords
; --------

[
  "if"
  "elif"
  "else"
  "endif"
] @keyword.conditional

[
  "foreach"
  "endforeach"
  (break_statement)
  (continue_statement)
] @keyword.repeat

(foreach_statement
  ":" @punctuation.delimiter)

[
  "testcase"
  "endtestcase"
] @keyword

[
  "and"
  "or"
  "not"
  "in"
] @keyword.operator

; Names
; -----

(identifier) @variable

; The objects Meson defines before running a build file.
((identifier) @variable.builtin
  (#any-of? @variable.builtin "meson" "build_machine" "host_machine" "target_machine"))

(keyword_argument
  name: (identifier) @variable.parameter)

; Functions
; ---------

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (identifier) @function.builtin
  (#any-of? @function.builtin
    "add_global_arguments" "add_global_link_arguments" "add_languages"
    "add_project_arguments" "add_project_dependencies"
    "add_project_link_arguments" "add_test_setup" "alias_target" "assert"
    "benchmark" "both_libraries" "build_target" "configuration_data"
    "configure_file" "custom_target" "debug" "declare_dependency" "dependency"
    "disabler" "environment" "error" "executable" "expect_error" "files"
    "find_program" "generator" "get_option" "get_variable" "import"
    "include_directories" "install_data" "install_emptydir" "install_headers"
    "install_man" "install_subdir" "install_symlink" "is_disabler"
    "is_variable" "jar" "join_paths" "library" "message" "option" "project"
    "range" "run_command" "run_target" "set_variable" "shared_library"
    "shared_module" "static_library" "structured_sources" "subdir"
    "subdir_done" "subproject" "summary" "test" "unset_variable" "vcs_tag"
    "warning"))

(method_call
  method: (identifier) @function.method.call)

; Literals
; --------

(integer) @number

(boolean) @boolean

[
  (string)
  (format_string)
] @string

(escape_sequence) @string.escape

(interpolation) @string.special

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "+"
  "-"
  "*"
  "/"
  "%"
  "?"
] @operator

(conditional_expression
  ":" @operator)

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ","
  "."
] @punctuation.delimiter

(keyword_argument
  ":" @punctuation.delimiter)

(pair
  ":" @punctuation.delimiter)
`,tags:`; Variables a build file assigns, and the functions and methods it calls.

(assignment
  left: (identifier) @name) @definition.constant

(foreach_statement
  variable: (identifier) @name) @definition.constant

(call_expression
  function: (identifier) @name) @reference.call

(method_call
  method: (identifier) @name) @reference.call
`,folds:`[
  (if_statement)
  (elif_clause)
  (else_clause)
  (foreach_statement)
  (testcase_statement)
  (argument_list)
  (array)
  (dictionary)
] @fold
`}},nix:{wasm:"tree-sitter-nix.wasm",title:"Nix",scope:"source.nix",fileTypes:["nix"],injectionRegex:"^nix$",queries:{highlights:`; Highlights for Nix.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Comments
; --------

(comment) @comment

; Literals
; --------

; Strings and paths are captured piece by piece, so that the code in an
; interpolation is not inside a string range.
(string_fragment) @string
(string_expression "\\"" @string)
(indented_string_expression "''" @string)
(escape_sequence) @string.escape

(path_fragment) @string.special.path
(spath_expression) @string.special.path
(uri_expression) @string.special.url

(integer_expression) @number
(float_expression) @number.float

; Predefined names. They can be shadowed, so they are identifiers in the tree
; and recognized here by name.
; -------------------------------------------------------------------------

((identifier) @boolean
  (#any-of? @boolean "true" "false"))

((identifier) @constant.builtin
  (#any-of? @constant.builtin "null" "__curPos" "__currentSystem" "__currentTime"
    "__nixPath" "__nixVersion" "__storeDir" "__langVersion"))

((identifier) @module.builtin
  (#eq? @module.builtin "builtins"))

; Functions that are in scope without \`builtins.\`.
((identifier) @function.builtin
  (#any-of? @function.builtin
    "abort" "baseNameOf" "break" "derivation" "derivationStrict" "dirOf"
    "fetchGit" "fetchMercurial" "fetchTarball" "fetchTree" "fromTOML" "import"
    "isNull" "map" "placeholder" "removeAttrs" "scopedImport" "throw"
    "toString"))

; Attributes
; ----------

(attrpath
  attr: (identifier) @property)

(inherited_attrs
  attr: (identifier) @property)

; Functions
; ---------

(formal
  name: (identifier) @variable.parameter)

(function_expression
  universal: (identifier) @variable.parameter)

(apply_expression
  function: (variable_expression
    name: (identifier) @function.call))

(apply_expression
  function: (select_expression
    attrpath: (attrpath
      attr: (identifier) @function.call .)))

(binding
  attrpath: (attrpath
    attr: (identifier) @function .)
  expression: (function_expression))

((apply_expression
  function: (variable_expression
    name: (identifier) @function.builtin))
  (#any-of? @function.builtin
    "abort" "baseNameOf" "break" "derivation" "derivationStrict" "dirOf"
    "fetchGit" "fetchMercurial" "fetchTarball" "fetchTree" "fromTOML" "import"
    "isNull" "map" "placeholder" "removeAttrs" "scopedImport" "throw"
    "toString"))

(apply_expression
  function: (select_expression
    expression: (variable_expression
      name: (identifier) @module.builtin)
    attrpath: (attrpath
      attr: (identifier) @function.builtin .))
  (#eq? @module.builtin "builtins"))

; Keywords
; --------

[
  "let"
  "in"
  "rec"
  "inherit"
  "with"
] @keyword

"assert" @keyword.debug

[
  "if"
  "then"
  "else"
] @keyword.conditional

; Only in \`a.b or c\`; as an attribute name (\`lib.or\`) it is an identifier.
"or" @keyword.operator

; Operators
; ---------

[
  "!" "-" "+" "*" "/"
  "++" "//"
  "==" "!=" "<" "<=" ">" ">="
  "&&" "||" "->"
  "|>" "<|"
  "?"
  "="
  "@"
] @operator

; Punctuation
; -----------

[
  "(" ")"
  "[" "]"
  "{" "}"
] @punctuation.bracket

[
  "."
  ","
  ";"
  ":"
] @punctuation.delimiter

(ellipses) @punctuation.special

(interpolation
  "\${" @punctuation.special
  "}" @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

; Build phases and hooks are shell scripts:
;   buildPhase = '' … '';
(binding
  attrpath: (attrpath
    attr: (identifier) @_name .)
  expression: (indented_string_expression
    (string_fragment) @injection.content)
  (#match? @_name "^(unpack|patch|configure|build|check|install|fixup|installCheck|dist|shell)Phase$|^(pre|post)(Unpack|Patch|Configure|Build|Check|Install|Fixup|InstallCheck|Dist)$|^shellHook$|^(script|preStart|postStart|preStop|postStop)$")
  (#set! injection.language "bash")
  (#set! injection.combined))

; writeShellScript "name" '' … '', runCommand "name" { } '' … '' and the like.
(apply_expression
  function: [
    (variable_expression
      name: (identifier) @_function)
    (select_expression
      attrpath: (attrpath
        attr: (identifier) @_function .))
  ]
  argument: (indented_string_expression
    (string_fragment) @injection.content)
  (#match? @_function "^(writeShellScript|writeShellScriptBin|writeShellApplication|runCommand|runCommandLocal|runCommandCC|writeScript|writeScriptBin)$")
  (#set! injection.language "bash")
  (#set! injection.combined))

; A language named in a comment right before a string: /* lua */ '' … ''
((comment) @injection.language
  .
  [
    (indented_string_expression
      (string_fragment) @injection.content)
    (string_expression
      (string_fragment) @injection.content)
  ]
  (#match? @injection.language "^/\\\\*\\\\s*[a-zA-Z0-9_+-]+\\\\s*\\\\*/$")
  (#gsub! @injection.language "/%*%s*([%w%p]+)%s*%*/" "%1")
  (#set! injection.combined))
`,locals:`; Scopes
; ------

[
  (source_code)
  (function_expression)
  (let_expression)
  (let_attrset_expression)
  (rec_attrset_expression)
] @local.scope

; Definitions
; -----------

(function_expression
  universal: (identifier) @local.definition.parameter)

(formal
  name: (identifier) @local.definition.parameter)

; \`let x = …;\`, \`rec { x = …; }\`: the first attribute of a binding names a
; variable in the scope.
(let_expression
  (binding_set
    binding: (binding
      attrpath: (attrpath
        .
        attr: (identifier) @local.definition.var))))

(let_attrset_expression
  (binding_set
    binding: (binding
      attrpath: (attrpath
        .
        attr: (identifier) @local.definition.var))))

(rec_attrset_expression
  (binding_set
    binding: (binding
      attrpath: (attrpath
        .
        attr: (identifier) @local.definition.var))))

; \`inherit x;\` and \`inherit (e) x;\` in a let or rec set.
(let_expression
  (binding_set
    binding: (_
      attrs: (inherited_attrs
        attr: (identifier) @local.definition.var))))

(rec_attrset_expression
  (binding_set
    binding: (_
      attrs: (inherited_attrs
        attr: (identifier) @local.definition.var))))

; References
; ----------

(variable_expression
  name: (identifier) @local.reference)
`,tags:`; A binding whose value is a function defines that function.
(binding
  attrpath: (attrpath
    attr: (identifier) @name .)
  expression: (function_expression)) @definition.function

(apply_expression
  function: [
    (variable_expression
      name: (identifier) @name)
    (select_expression
      attrpath: (attrpath
        attr: (identifier) @name .))
  ]) @reference.call
`,folds:`[
  (attrset_expression)
  (rec_attrset_expression)
  (let_attrset_expression)
  (let_expression)
  (list_expression)
  (formals)
  (parenthesized_expression)
  (indented_string_expression)
  (comment)
] @fold
`}},python:{wasm:"tree-sitter-python.wasm",title:"Python",scope:"source.python",fileTypes:["py","pyi","pyw","SConstruct","SConscript","wscript"],injectionRegex:"^(py|python)$",queries:{highlights:`; Highlights for Python.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Names by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

((identifier) @variable.builtin
  (#any-of? @variable.builtin "self" "cls"))

((identifier) @constant.builtin
  (#any-of? @constant.builtin "NotImplemented" "Ellipsis" "__debug__"))

((identifier) @variable.builtin
  (#any-of? @variable.builtin
    "__name__" "__file__" "__doc__" "__package__" "__spec__" "__loader__"
    "__builtins__" "__dict__" "__class__" "__module__" "__qualname__"
    "__all__" "__slots__" "__annotations__"))

((identifier) @type.builtin
  (#any-of? @type.builtin
    "bool" "bytearray" "bytes" "complex" "dict" "float" "frozenset" "int"
    "list" "memoryview" "object" "range" "set" "slice" "str" "tuple" "type"))

((identifier) @type.builtin
  (#match? @type.builtin
    "^(BaseException|Exception|BaseExceptionGroup|ExceptionGroup|ArithmeticError|AssertionError|AttributeError|BlockingIOError|BrokenPipeError|BufferError|ChildProcessError|ConnectionAbortedError|ConnectionError|ConnectionRefusedError|ConnectionResetError|EOFError|EnvironmentError|FileExistsError|FileNotFoundError|FloatingPointError|GeneratorExit|IOError|ImportError|IndentationError|IndexError|InterruptedError|IsADirectoryError|KeyError|KeyboardInterrupt|LookupError|MemoryError|ModuleNotFoundError|NameError|NotADirectoryError|NotImplementedError|OSError|OverflowError|PermissionError|ProcessLookupError|PythonFinalizationError|RecursionError|ReferenceError|RuntimeError|StopAsyncIteration|StopIteration|SyntaxError|SystemError|SystemExit|TabError|TimeoutError|TypeError|UnboundLocalError|UnicodeDecodeError|UnicodeEncodeError|UnicodeError|UnicodeTranslateError|ValueError|ZeroDivisionError|Warning|BytesWarning|DeprecationWarning|EncodingWarning|FutureWarning|ImportWarning|PendingDeprecationWarning|ResourceWarning|RuntimeWarning|SyntaxWarning|UnicodeWarning|UserWarning)$"))

; Attributes and parameters
; -------------------------

(attribute
  attribute: (identifier) @property)

((attribute
  attribute: (identifier) @constant)
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

(keyword_argument
  name: (identifier) @variable.parameter)

(parameters
  (identifier) @variable.parameter)

(lambda_parameters
  (identifier) @variable.parameter)

(default_parameter
  name: (identifier) @variable.parameter)

(typed_parameter
  (identifier) @variable.parameter)

(typed_default_parameter
  name: (identifier) @variable.parameter)

(list_splat_pattern
  (identifier) @variable.parameter)

(dictionary_splat_pattern
  (identifier) @variable.parameter)

(keyword_pattern
  name: (identifier) @variable.parameter)

((parameters
  .
  (identifier) @variable.builtin)
  (#any-of? @variable.builtin "self" "cls"))

; Types
; -----

(type
  (identifier) @type)

(type
  (subscript
    value: (identifier) @type))

(type
  (subscript
    subscript: (identifier) @type))

(type
  (binary_operator
    [
      left: (identifier) @type
      right: (identifier) @type
    ]))

(type
  (attribute
    attribute: (identifier) @type))

(type_parameter
  name: (identifier) @type)

(type_alias_statement
  name: (identifier) @type)

(class_definition
  name: (identifier) @type)

(class_definition
  superclasses: (argument_list
    (identifier) @type))

(class_pattern
  (dotted_name
    (identifier) @type .))

; Functions
; ---------

(function_definition
  name: (identifier) @function)

((class_definition
  body: (block
    [
      (function_definition
        name: (identifier) @function.method)
      (decorated_definition
        definition: (function_definition
          name: (identifier) @function.method))
    ])))

((class_definition
  body: (block
    [
      (function_definition
        name: (identifier) @constructor)
      (decorated_definition
        definition: (function_definition
          name: (identifier) @constructor))
    ]))
  (#eq? @constructor "__init__"))

(call
  function: (identifier) @function.call)

(call
  function: (attribute
    attribute: (identifier) @function.method.call))

((call
  function: (identifier) @constructor)
  (#match? @constructor "^[A-Z]"))

((call
  function: (attribute
    attribute: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

((call
  function: (identifier) @type.builtin)
  (#match? @type.builtin
    "^(BaseException|Exception|BaseExceptionGroup|ExceptionGroup|ArithmeticError|AssertionError|AttributeError|BlockingIOError|BrokenPipeError|BufferError|ChildProcessError|ConnectionAbortedError|ConnectionError|ConnectionRefusedError|ConnectionResetError|EOFError|EnvironmentError|FileExistsError|FileNotFoundError|FloatingPointError|GeneratorExit|IOError|ImportError|IndentationError|IndexError|InterruptedError|IsADirectoryError|KeyError|KeyboardInterrupt|LookupError|MemoryError|ModuleNotFoundError|NameError|NotADirectoryError|NotImplementedError|OSError|OverflowError|PermissionError|ProcessLookupError|PythonFinalizationError|RecursionError|ReferenceError|RuntimeError|StopAsyncIteration|StopIteration|SyntaxError|SystemError|SystemExit|TabError|TimeoutError|TypeError|UnboundLocalError|UnicodeDecodeError|UnicodeEncodeError|UnicodeError|UnicodeTranslateError|ValueError|ZeroDivisionError|Warning|BytesWarning|DeprecationWarning|EncodingWarning|FutureWarning|ImportWarning|PendingDeprecationWarning|ResourceWarning|RuntimeWarning|SyntaxWarning|UnicodeWarning|UserWarning)$"))

((call
  function: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "abs" "aiter" "all" "anext" "any" "ascii" "bin" "breakpoint" "callable"
    "chr" "classmethod" "compile" "delattr" "dir" "divmod" "enumerate" "eval"
    "exec" "filter" "format" "getattr" "globals" "hasattr" "hash" "help" "hex"
    "id" "input" "isinstance" "issubclass" "iter" "len" "locals" "map" "max"
    "min" "next" "oct" "open" "ord" "pow" "print" "property" "repr"
    "reversed" "round" "setattr" "sorted" "staticmethod" "sum" "super" "vars"
    "zip" "__import__"))

((call
  function: (identifier) @type.builtin)
  (#any-of? @type.builtin
    "bool" "bytearray" "bytes" "complex" "dict" "float" "frozenset" "int"
    "list" "memoryview" "object" "range" "set" "slice" "str" "tuple" "type"))

(decorator
  "@" @attribute)

(decorator
  (identifier) @attribute)

(decorator
  (attribute
    attribute: (identifier) @attribute))

(decorator
  (call
    function: (identifier) @attribute))

(decorator
  (call
    function: (attribute
      attribute: (identifier) @attribute)))

; Modules
; -------

(import_statement
  name: (dotted_name
    (identifier) @module))

(import_statement
  name: (aliased_import
    name: (dotted_name
      (identifier) @module)
    alias: (identifier) @module))

(import_from_statement
  module_name: (dotted_name
    (identifier) @module))

(import_from_statement
  module_name: (relative_import
    (dotted_name
      (identifier) @module)))

; Literals
; --------

(comment) @comment

(string) @string

; A string on its own as the first statement of a module, class or function.
(module
  .
  (expression_statement
    (string) @string.documentation))

(class_definition
  body: (block
    .
    (expression_statement
      (string) @string.documentation)))

(function_definition
  body: (block
    .
    (expression_statement
      (string) @string.documentation)))

(escape_sequence) @string.escape

(escape_interpolation) @string.escape

(integer) @number

(float) @number.float

[
  (true)
  (false)
] @boolean

(none) @constant.builtin

(ellipsis) @constant.builtin

; Punctuation
; -----------

[
  ","
  "."
  ":"
  ";"
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

(type_parameters
  [
    "["
    "]"
  ] @punctuation.bracket)

(interpolation
  [
    "{"
    "}"
  ] @punctuation.special)

(interpolation
  "=" @punctuation.special)

(type_conversion) @punctuation.special

(format_specifier) @string.special

(format_specifier
  ":" @punctuation.special)

; Operators
; ---------

[
  "-"
  "-="
  "->"
  "!="
  "*"
  "**"
  "**="
  "*="
  "/"
  "//"
  "//="
  "/="
  "&"
  "&="
  "%"
  "%="
  "^"
  "^="
  "+"
  "+="
  "<"
  "<<"
  "<<="
  "<="
  "="
  "=="
  ">"
  ">="
  ">>"
  ">>="
  "|"
  "|="
  "~"
  ":="
  "@="
] @operator

(binary_operator
  operator: "@" @operator)

(keyword_separator) @operator

(positional_separator) @operator

(list_splat
  "*" @operator)

(dictionary_splat
  "**" @operator)

(splat_pattern
  [
    "*"
    "**"
  ] @operator)

(list_splat_pattern
  "*" @operator)

(dictionary_splat_pattern
  "**" @operator)

(wildcard_import) @operator

(import_prefix) @punctuation.delimiter

; Keywords
; --------

[
  "and"
  "in"
  "is"
  "not"
  "or"
  "is not"
  "not in"
] @keyword.operator

[
  "as"
  "assert"
  "del"
  "global"
  "nonlocal"
  "pass"
  "with"
] @keyword

(type_alias_statement
  "type" @keyword.type)

"class" @keyword.type

[
  "def"
  "lambda"
] @keyword.function

[
  "async"
  "await"
] @keyword.coroutine

[
  "return"
  "yield"
] @keyword.return

(yield
  "from" @keyword.return)

[
  "if"
  "elif"
  "else"
  "match"
  "case"
] @keyword.conditional

(conditional_expression
  [
    "if"
    "else"
  ] @keyword.conditional.ternary)

[
  "for"
  "while"
  "break"
  "continue"
] @keyword.repeat

[
  "try"
  "except"
  "finally"
  "raise"
] @keyword.exception

(raise_statement
  "from" @keyword.exception)

(except_group_clause
  "*" @keyword.exception)

[
  "import"
  "lazy"
] @keyword.import

(import_from_statement
  "from" @keyword.import)
`,locals:`; Scopes
; ------

[
  (module)
  (function_definition)
  (lambda)
  (class_definition)
  (list_comprehension)
  (dictionary_comprehension)
  (set_comprehension)
  (generator_expression)
] @local.scope

; Definitions
; -----------

(parameters
  (identifier) @local.definition.parameter)

(lambda_parameters
  (identifier) @local.definition.parameter)

(default_parameter
  name: (identifier) @local.definition.parameter)

(typed_parameter
  (identifier) @local.definition.parameter)

(typed_default_parameter
  name: (identifier) @local.definition.parameter)

(list_splat_pattern
  (identifier) @local.definition.parameter)

(dictionary_splat_pattern
  (identifier) @local.definition.parameter)

(type_parameter
  name: (identifier) @local.definition.type)

(function_definition
  name: (identifier) @local.definition.function)

(class_definition
  name: (identifier) @local.definition.type)

(assignment
  left: (identifier) @local.definition.var)

(assignment
  left: (expression_list
    (identifier) @local.definition.var))

(named_expression
  name: (identifier) @local.definition.var)

(for_statement
  left: (identifier) @local.definition.var)

(for_statement
  left: (expression_list
    (identifier) @local.definition.var))

(for_in_clause
  left: (identifier) @local.definition.var)

(for_in_clause
  left: (expression_list
    (identifier) @local.definition.var))

(with_item
  alias: (identifier) @local.definition.var)

(except_clause
  alias: (identifier) @local.definition.var)

(except_group_clause
  alias: (identifier) @local.definition.var)

(as_pattern
  alias: (identifier) @local.definition.var)

(aliased_import
  alias: (identifier) @local.definition.import)

(import_statement
  name: (dotted_name
    .
    (identifier) @local.definition.import))

(import_from_statement
  name: (dotted_name
    (identifier) @local.definition.import))

; References
; ----------

(identifier) @local.reference
`,tags:`(function_definition
  name: (identifier) @name) @definition.function

(class_definition
  name: (identifier) @name) @definition.class

(class_definition
  body: (block
    (function_definition
      name: (identifier) @name) @definition.method))

(class_definition
  body: (block
    (decorated_definition
      definition: (function_definition
        name: (identifier) @name) @definition.method)))

(type_alias_statement
  name: (identifier) @name) @definition.type

(call
  function: [
    (identifier) @name
    (attribute
      attribute: (identifier) @name)
  ]) @reference.call
`,folds:`[
  (function_definition)
  (class_definition)
  (decorated_definition)
  (if_statement)
  (elif_clause)
  (else_clause)
  (for_statement)
  (while_statement)
  (try_statement)
  (except_clause)
  (except_group_clause)
  (finally_clause)
  (with_statement)
  (match_statement)
  (case_clause)
  (list)
  (tuple)
  (set)
  (dictionary)
  (argument_list)
  (parameters)
  (list_comprehension)
  (dictionary_comprehension)
  (set_comprehension)
  (generator_expression)
  (parenthesized_expression)
  (import_from_statement)
  (string)
] @fold
`}},ruby:{wasm:"tree-sitter-ruby.wasm",title:"Ruby",scope:"source.ruby",fileTypes:["rb","rake","gemspec","ru","rbw","Rakefile","Gemfile","Guardfile","Vagrantfile","Podfile","Brewfile","Capfile","Fastfile","Dangerfile"],injectionRegex:"^(ruby|rb)$",queries:{highlights:`; Highlights for Ruby.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Constants: \`Foo\` names a class or module, \`FOO\` a value.
(constant) @type

((constant) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]*$"))

; Variables
; ---------

[
  (instance_variable)
  (class_variable)
] @variable.member

(global_variable) @variable.builtin

[
  (self)
  (super)
] @variable.builtin

; Parameters
; ----------

(parameters
  (identifier) @variable.parameter)

(method_parameters
  (identifier) @variable.parameter)

(lambda_parameters
  (identifier) @variable.parameter)

(block_parameters
  (identifier) @variable.parameter)

(block_parameters
  locals: (identifier) @variable.parameter)

(destructured_parameter
  (identifier) @variable.parameter)

(optional_parameter
  name: (identifier) @variable.parameter)

(keyword_parameter
  name: (identifier) @variable.parameter)

(splat_parameter
  name: (identifier) @variable.parameter)

(hash_splat_parameter
  name: (identifier) @variable.parameter)

(block_parameter
  name: (identifier) @variable.parameter)

; Calls
; -----

; \`foo?\` and \`foo!\` are always methods.
((identifier) @function.call
  (#match? @function.call "[?!]$"))

(call
  method: [
    (identifier)
    (constant)
  ] @function.call)

(call
  method: (operator) @operator)

; Methods that read like keywords, called without a receiver.
(call
  !receiver
  method: (identifier) @function.builtin
  (#any-of? @function.builtin
    "require" "require_relative" "load" "autoload" "include" "extend"
    "prepend" "attr_reader" "attr_writer" "attr_accessor" "private"
    "protected" "public" "module_function" "private_constant"
    "public_constant" "private_class_method" "public_class_method"
    "define_method" "alias_method" "raise" "fail" "catch" "throw" "loop"
    "lambda" "proc" "puts" "print" "p" "pp" "binding" "block_given?"
    "using" "refine" "freeze" "frozen?" "format" "sprintf" "printf"
    "warn" "exit" "abort" "at_exit" "sleep" "rand" "srand"))

((identifier) @function.builtin
  (#any-of? @function.builtin "block_given?" "binding" "__method__" "__dir__" "__callee__"))

; Definitions
; -----------

(method
  name: [
    (identifier)
    (constant)
  ] @function.method)

(singleton_method
  name: [
    (identifier)
    (constant)
  ] @function.method)

(setter
  name: (identifier) @function.method)

(method
  name: (operator) @function.method)

(singleton_method
  name: (operator) @function.method)

(alias
  name: (identifier) @function.method)

(alias
  alias: (identifier) @function.method)

(class
  name: (constant) @type)

(class
  name: (scope_resolution
    name: (constant) @type))

(module
  name: (constant) @type)

(module
  name: (scope_resolution
    name: (constant) @type))

(superclass
  (constant) @type)

; Hash keys: \`{key: value}\`, \`foo(key: value)\`
(pair
  key: (hash_key_symbol) @property)

(keyword_pattern
  key: (hash_key_symbol) @property)

; Literals
; --------

[
  (string)
  (bare_string)
  (heredoc_body)
] @string

(heredoc_beginning) @label

(subshell) @string.special

[
  (simple_symbol)
  (delimited_symbol)
  (bare_symbol)
] @string.special.symbol

(regex) @string.regexp

(escape_sequence) @string.escape

(character) @character

[
  (integer)
  (float)
  (rational)
  (complex)
] @number

[
  (true)
  (false)
] @boolean

[
  (nil)
  (file)
  (line)
  (encoding)
] @constant.builtin

[
  (comment)
  (uninterpreted)
] @comment

; The code in an interpolation has captures of its own, which win over the
; string around it. Its delimiters are at the end, after punctuation.

; Keywords
; --------

[
  "if"
  "unless"
  "else"
  "elsif"
  "case"
  "when"
  "then"
] @keyword.conditional

(in_clause
  "in" @keyword.conditional)

(if_modifier
  "if" @keyword.conditional)

(unless_modifier
  "unless" @keyword.conditional)

[
  "while"
  "until"
  "for"
  "do"
] @keyword.repeat

(for
  "in" @keyword.repeat)

[
  "begin"
  "rescue"
  "ensure"
  "retry"
] @keyword.exception

[
  "return"
  "yield"
  "break"
  "next"
  "redo"
] @keyword.return

"def" @keyword.function

[
  "class"
  "module"
] @keyword.type

[
  "and"
  "or"
  "not"
  "defined?"
] @keyword.operator

[
  "alias"
  "undef"
  "BEGIN"
  "END"
  "end"
] @keyword

(test_pattern
  "in" @keyword.operator)

; Operators and punctuation
; -------------------------

[
  "="
  "+="
  "-="
  "*="
  "**="
  "/="
  "%="
  "||="
  "&&="
  "|="
  "&="
  "^="
  "<<="
  ">>="
  "=="
  "!="
  "==="
  "<=>"
  "=~"
  "!~"
  "<"
  "<="
  ">"
  ">="
  "+"
  "-"
  "*"
  "**"
  "/"
  "%"
  "!"
  "~"
  "&"
  "^"
  "<<"
  ">>"
  "&&"
  "||"
  ".."
  "..."
  "=>"
  "->"
  "?"
] @operator

(binary
  operator: "|" @operator)

(alternative_pattern
  "|" @operator)

(conditional
  ":" @operator)

(splat_argument
  "*" @operator)

(hash_splat_argument
  "**" @operator)

(block_argument
  "&" @operator)

(variable_reference_pattern
  "^" @operator)

(expression_reference_pattern
  "^" @operator)

[
  ","
  ";"
  "."
  "&."
  "::"
] @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

(block_parameters
  "|" @punctuation.bracket)

(block_parameters
  "||" @punctuation.bracket)

; \`/\` also delimits a regex.
(regex
  "/" @string.regexp)

(interpolation
  [
    "#{"
    "}"
  ] @punctuation.special)

(interpolation
  "#" @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))
`,locals:`; Scopes
; ------

[
  (program)
  (method)
  (singleton_method)
  (class)
  (singleton_class)
  (module)
  (block)
  (do_block)
  (lambda)
] @local.scope

; Definitions
; -----------

(assignment
  left: (identifier) @local.definition.var)

(operator_assignment
  left: (identifier) @local.definition.var)

(left_assignment_list
  (identifier) @local.definition.var)

(rest_assignment
  (identifier) @local.definition.var)

(destructured_left_assignment
  (identifier) @local.definition.var)

(for
  pattern: (identifier) @local.definition.var)

(exception_variable
  (identifier) @local.definition.var)

(parameters
  (identifier) @local.definition.parameter)

(method_parameters
  (identifier) @local.definition.parameter)

(lambda_parameters
  (identifier) @local.definition.parameter)

(block_parameters
  (identifier) @local.definition.parameter)

(destructured_parameter
  (identifier) @local.definition.parameter)

(optional_parameter
  name: (identifier) @local.definition.parameter)

(keyword_parameter
  name: (identifier) @local.definition.parameter)

(splat_parameter
  name: (identifier) @local.definition.parameter)

(hash_splat_parameter
  name: (identifier) @local.definition.parameter)

(block_parameter
  name: (identifier) @local.definition.parameter)

; References
; ----------

(identifier) @local.reference
`,tags:`(method
  name: (_) @name) @definition.method

(singleton_method
  name: (_) @name) @definition.method

(alias
  name: (_) @name) @definition.method

(class
  name: [
    (constant) @name
    (scope_resolution
      name: (_) @name)
  ]) @definition.class

(module
  name: [
    (constant) @name
    (scope_resolution
      name: (_) @name)
  ]) @definition.module

(assignment
  left: (constant) @name) @definition.constant

(call
  method: [
    (identifier)
    (constant)
  ] @name) @reference.call

(superclass
  (constant) @name) @reference.class
`,folds:`[
  (method)
  (singleton_method)
  (class)
  (singleton_class)
  (module)
  (if)
  (unless)
  (while)
  (until)
  (for)
  (case)
  (case_match)
  (when)
  (in_clause)
  (begin)
  (do_block)
  (block)
  (lambda)
  (array)
  (hash)
  (argument_list)
  (heredoc_body)
  (comment)
] @fold
`}},rust:{wasm:"tree-sitter-rust.wasm",title:"Rust",scope:"source.rust",fileTypes:["rs"],injectionRegex:"^rust$",queries:{highlights:`; Highlights for Rust.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

(metavariable) @variable

(self) @variable.builtin

; Names by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

; Types
; -----

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "bool" "char" "str" "u8" "u16" "u32" "u64" "u128" "usize"
    "i8" "i16" "i32" "i64" "i128" "isize" "f16" "f32" "f64" "f128"))

((identifier) @type.builtin
  (#any-of? @type.builtin
    "bool" "char" "str" "u8" "u16" "u32" "u64" "u128" "usize"
    "i8" "i16" "i32" "i64" "i128" "isize" "f16" "f32" "f64" "f128"))

((type_identifier) @type.builtin
  (#eq? @type.builtin "Self"))

((identifier) @type.builtin
  (#eq? @type.builtin "Self"))

(inferred_type) @type.builtin

(never_type) @type.builtin

(lifetime) @label

(label) @label

; Paths
; -----

; Modules and crates in paths are highlighted as types.

(scoped_identifier
  path: (identifier) @type)

(scoped_type_identifier
  path: (identifier) @type)

; The middle parts of a path: \`collections\` in \`std::collections::HashMap\`.
(scoped_identifier
  path: (scoped_identifier
    name: (identifier) @type))

(scoped_type_identifier
  path: (scoped_identifier
    name: (identifier) @type))

(scoped_use_list
  path: (scoped_identifier
    name: (identifier) @type))

(use_wildcard
  (scoped_identifier
    name: (identifier) @type))

(use_wildcard
  (identifier) @type)

(scoped_use_list
  path: (identifier) @type)

(use_declaration
  argument: (identifier) @type)

(use_declaration
  argument: (scoped_identifier
    name: (identifier) @type))

(use_as_clause
  path: (identifier) @type)

(use_list
  (identifier) @type)

(mod_item
  name: (identifier) @type)

(extern_crate_declaration
  name: (identifier) @type)

(extern_crate_declaration
  alias: (identifier) @type)

; Names in a path that look like types or constants keep that look.
(scoped_identifier
  path: (identifier) @type
  (#match? @type "^[A-Z]"))

(scoped_identifier
  name: (identifier) @type
  (#match? @type "^[A-Z]"))

(scoped_identifier
  name: (identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

(scoped_type_identifier
  path: (identifier) @type
  (#match? @type "^[A-Z]"))

((use_declaration
  argument: (scoped_identifier
    name: (identifier) @type))
  (#match? @type "^[A-Z]"))

((use_list
  (identifier) @type)
  (#match? @type "^[A-Z]"))

; Fields, parameters and variants
; -------------------------------

(field_identifier) @property

(shorthand_field_identifier) @property

; Field accesses (\`self.rest\`) are variables; field declarations and
; initializers stay properties. Method calls are matched further down.
(field_expression
  field: (field_identifier) @variable)

(shorthand_field_initializer
  (identifier) @property)

(parameter
  pattern: (identifier) @variable.parameter)

(parameter
  pattern: (mut_pattern
    (identifier) @variable.parameter))

(parameter
  pattern: (ref_pattern
    (identifier) @variable.parameter))

(closure_parameters
  (identifier) @variable.parameter)

(enum_variant
  name: (identifier) @constant)

(const_item
  name: (identifier) @constant)

(static_item
  name: (identifier) @constant)

(const_parameter
  name: (identifier) @constant)

; Functions
; ---------

(function_item
  name: (identifier) @function)

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (scoped_identifier
    name: (identifier) @function.call))

(call_expression
  function: (field_expression
    field: (field_identifier) @function.method.call))

(generic_function
  function: (identifier) @function.call)

(generic_function
  function: (scoped_identifier
    name: (identifier) @function.call))

(generic_function
  function: (field_expression
    field: (field_identifier) @function.method.call))

(macro_invocation
  macro: (identifier) @tag
  "!" @tag)

(macro_invocation
  macro: (scoped_identifier
    name: (identifier) @tag)
  "!" @tag)

(macro_definition
  name: (identifier) @tag)

; Attributes
; ----------

(attribute_item) @attribute

(inner_attribute_item) @attribute

(attribute
  (identifier) @attribute)

(attribute
  (scoped_identifier
    name: (identifier) @attribute))

; Comments
; --------

(line_comment) @comment

(block_comment) @comment

(doc_comment) @comment.documentation

((block_comment) @comment.documentation
  (#match? @comment.documentation "^/[*][*][^*/]|^/[*]!"))

(shebang) @keyword.directive

; Literals
; --------

(string_literal) @string

(raw_string_literal) @string

(escape_sequence) @string.escape

(char_literal) @character

(integer_literal) @number

(float_literal) @number.float

(boolean_literal) @boolean

; Keywords
; --------

[
  "as"
  "box"
  "default"
  "dyn"
  "impl"
  "in"
  "move"
  "raw"
  "ref"
  "safe"
  "union"
  "use"
  "where"
  "yeet"
  "do"
  "gen"
  "auto"
  "final"
  "let"
  "macro_rules"
  "macro"
  (mutable_specifier)
  (ref_specifier)
] @keyword

[
  "struct"
  "enum"
  "trait"
  "type"
] @keyword.type

[
  "const"
  "static"
  "extern"
  "unsafe"
  "pub"
  (visibility_modifier)
] @keyword.modifier

"fn" @keyword.function

[
  "mod"
  "crate"
] @keyword.import

(use_declaration
  "use" @keyword.import)

(extern_crate_declaration
  "extern" @keyword.import)

[
  "async"
  "await"
] @keyword.coroutine

[
  "return"
  "yield"
  "become"
] @keyword.return

[
  "if"
  "else"
  "match"
] @keyword.conditional

[
  "loop"
  "while"
  "for"
  "break"
  "continue"
] @keyword.repeat

"try" @keyword.exception

(for_lifetimes
  "for" @keyword)

(higher_ranked_trait_bound
  (for_lifetimes
    "for" @keyword))

(impl_item
  "for" @keyword)

(crate) @keyword.import

(super) @keyword.import

; Operators
; ---------

[
  "+" "-" "*" "/" "%" "^" "!" "&" "|" "&&" "||" "<<" ">>"
  "+=" "-=" "*=" "/=" "%=" "^=" "&=" "|=" "<<=" ">>=" "="
  "==" "!=" ">" "<" ">=" "<=" "@" ".." "..=" "..." "?" "->" "=>"
] @operator

(closure_parameters
  "|" @punctuation.bracket)

(type_arguments
  ["<" ">"] @punctuation.bracket)

(type_parameters
  ["<" ">"] @punctuation.bracket)

(for_lifetimes
  ["<" ">"] @punctuation.bracket)

(bracketed_type
  ["<" ">"] @punctuation.bracket)

(reference_type
  "&" @operator)

(pointer_type
  "*" @operator)

; Punctuation
; -----------

["(" ")" "[" "]" "{" "}"] @punctuation.bracket

["," "." ":" "::" ";"] @punctuation.delimiter

(attribute_item
  "#" @punctuation.special)

(inner_attribute_item
  ["#" "!"] @punctuation.special)

; Macro bodies
; ------------

; A token tree is not parsed, so its punctuation keeps a neutral color.
(token_tree
  ["(" ")" "[" "]" "{" "}"] @punctuation.bracket)

(macro_invocation
  "!" @tag)

(macro_definition
  "!" @tag)

; A name followed by \`(..)\` in a token tree is most likely a call, a tuple
; struct or enum variant included:
; \`format!("{}", f(x))\` and \`self.area()\`.
(token_tree
  (identifier) @function.call
  .
  (token_tree
    .
    "("))

(token_tree
  "."
  .
  (identifier) @function.method.call
  .
  (token_tree
    .
    "("))

(token_tree
  "self" @variable.builtin)

; \`name!\` in a token tree is a macro.
(token_tree
  (identifier) @tag
  .
  "!" @tag)
`,injections:`([
  (line_comment)
  (block_comment)
] @injection.content
  (#set! injection.language "comment"))

; The body of a macro invocation is a token tree; reparse it as Rust.
(macro_invocation
  (token_tree) @injection.content
  (#set! injection.language "rust")
  (#set! injection.include-children))
`,locals:`; Scopes
; ------

[
  (source_file)
  (function_item)
  (closure_expression)
  (block)
  (if_expression)
  (match_arm)
  (for_expression)
  (while_expression)
  (loop_expression)
  (impl_item)
  (trait_item)
] @local.scope

; Definitions
; -----------

(parameter
  pattern: (identifier) @local.definition.parameter)

(parameter
  pattern: (mut_pattern
    (identifier) @local.definition.parameter))

(closure_parameters
  (identifier) @local.definition.parameter)

(self_parameter
  (self) @local.definition.parameter)

(let_declaration
  pattern: (identifier) @local.definition.var)

(let_declaration
  pattern: (mut_pattern
    (identifier) @local.definition.var))

(let_condition
  pattern: (identifier) @local.definition.var)

(for_expression
  pattern: (identifier) @local.definition.var)

(tuple_pattern
  (identifier) @local.definition.var)

(tuple_struct_pattern
  (identifier) @local.definition.var)

(slice_pattern
  (identifier) @local.definition.var)

(captured_pattern
  .
  (identifier) @local.definition.var)

(field_pattern
  name: (shorthand_field_identifier) @local.definition.var)

(field_pattern
  pattern: (identifier) @local.definition.var)

(type_parameter
  name: (type_identifier) @local.definition.type)

(const_parameter
  name: (identifier) @local.definition.constant)

(function_item
  name: (identifier) @local.definition.function)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference
`,tags:`; Definitions
; -----------

(function_item
  name: (identifier) @name) @definition.function

(declaration_list
  (function_item
    name: (identifier) @name) @definition.method)

(struct_item
  name: (type_identifier) @name) @definition.class

(union_item
  name: (type_identifier) @name) @definition.class

(enum_item
  name: (type_identifier) @name) @definition.class

(enum_variant
  name: (identifier) @name) @definition.constant

(trait_item
  name: (type_identifier) @name) @definition.interface

(trait_alias_item
  name: (type_identifier) @name) @definition.interface

(type_item
  name: (type_identifier) @name) @definition.type

(field_declaration
  name: (field_identifier) @name) @definition.field

(const_item
  name: (identifier) @name) @definition.constant

(static_item
  name: (identifier) @name) @definition.constant

(mod_item
  name: (identifier) @name) @definition.module

(macro_definition
  name: (identifier) @name) @definition.macro

(impl_item
  type: [
    (type_identifier) @name
    (generic_type type: (type_identifier) @name)
    (scoped_type_identifier name: (type_identifier) @name)
  ]) @reference.implementation

; References
; ----------

(call_expression
  function: [
    (identifier) @name
    (scoped_identifier name: (identifier) @name)
    (field_expression field: (field_identifier) @name)
    (generic_function function: [
      (identifier) @name
      (scoped_identifier name: (identifier) @name)
      (field_expression field: (field_identifier) @name)
    ])
  ]) @reference.call

(macro_invocation
  macro: [
    (identifier) @name
    (scoped_identifier name: (identifier) @name)
  ]) @reference.call

(impl_item
  trait: [
    (type_identifier) @name
    (generic_type type: (type_identifier) @name)
    (scoped_type_identifier name: (type_identifier) @name)
  ]) @reference.implementation
`,folds:`[
  (block)
  (declaration_list)
  (field_declaration_list)
  (ordered_field_declaration_list)
  (enum_variant_list)
  (field_initializer_list)
  (match_block)
  (match_arm)
  (token_tree)
  (use_list)
  (parameters)
  (arguments)
  (array_expression)
  (tuple_expression)
  (block_comment)
] @fold
`}},scss:{wasm:"tree-sitter-scss.wasm",title:"SCSS",scope:"source.scss",fileTypes:["scss"],injectionRegex:"^s?css$",queries:{highlights:`; Highlights for SCSS.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; Values
; ------

(identifier) @constant

; Custom property references: \`var(--gap)\`.
((identifier) @property
  (#match? @property "^--"))

(interpolated_identifier) @constant

(string) @string

(escape_sequence) @string.escape

(url) @string.special.path

(color) @constant

(number) @number

(unicode_range) @number

(boolean) @boolean

(null) @constant.builtin

(variable) @variable

(module) @module

(keyword_argument
  name: (variable) @variable.parameter)

(parameter
  name: (variable) @variable.parameter)

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (namespaced_name
    name: (identifier) @function.call))

(if_expression
  "if" @function.builtin)

(if_branch
  condition: (identifier) @keyword.conditional
  (#eq? @keyword.conditional "else"))

; Selectors
; ---------

(tag_name) @tag

(universal_selector) @tag

(nesting_selector) @variable.builtin

(nesting_selector
  (suffix) @type)

(class_name) @type

(id_name) @constant

(placeholder_name) @type

(attribute_name) @property

(pseudo_class_name) @type

(pseudo_element_name) @type

(nth) @number

; The plain parts of a name with interpolation in it.
(tag_name (identifier) @tag)
(class_name (identifier) @type)
(id_name (identifier) @constant)
(placeholder_name (identifier) @type)
(attribute_name (identifier) @property)
(pseudo_class_name (identifier) @type)
(pseudo_element_name (identifier) @type)

(keyframe_selectors) @attribute

(keyframe_selectors
  (number) @number)

; Declarations
; ------------

(property_name) @property

(property_name (identifier) @property)

(variable_declaration
  name: (variable) @variable)

(variable_declaration
  name: (namespaced_variable
    name: (variable) @variable))

(feature_query
  feature: (property_name) @property)

(keyword_query) @constant.builtin

; Definitions
; -----------

(mixin_statement
  name: (identifier) @function)

(function_statement
  name: (identifier) @function)

(include_statement
  name: (identifier) @function.call)

(include_statement
  name: (namespaced_name
    name: (identifier) @function.call))

(use_statement
  namespace: (identifier) @module)

(forward_prefix) @module

(forward_statement
  (identifier) @function)

; Keywords
; --------

[
  "@use"
  "@forward"
  "@import"
] @keyword.import

[
  "@mixin"
  "@function"
] @keyword.function

"@return" @keyword.return

[
  "@if"
  "@else"
  "@elseif"
] @keyword.conditional

(else_if_clause
  "if" @keyword.conditional)

[
  "@each"
  "@for"
  "@while"
] @keyword.repeat

[
  "@error"
  "@warn"
] @keyword.exception

[
  "@include"
  "@content"
  "@extend"
  "@debug"
  "@at-root"
  "@media"
  "@supports"
  "@container"
  "@page"
  "@scope"
  "@charset"
  (keyframes_keyword)
  (at_keyword)
] @keyword.directive

[
  "as"
  "with"
  "without"
  "show"
  "hide"
  "using"
  "in"
  "from"
  "through"
  "to"
  "of"
  "selector"
] @keyword

(keyframe_selectors
  [
    "from"
    "to"
  ] @attribute)

[
  "and"
  "or"
  "not"
  "only"
] @keyword.operator

[
  (important)
  (default_flag)
  (global_flag)
  (optional_flag)
] @keyword.modifier

; Operators and punctuation
; -------------------------

[
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "="
  "~"
  "~="
  "|="
  "^="
  "$="
  "*="
  "..."
] @operator

(placeholder_selector
  "%" @punctuation.delimiter)

[
  "{"
  "}"
  "("
  ")"
  "["
  "]"
] @punctuation.bracket

[
  ","
  ";"
  ":"
  "."
  "#"
  "::"
] @punctuation.delimiter

(interpolation
  [
    "#{"
    "}"
  ] @punctuation.special)

(comment) @comment

(single_line_comment) @comment
`,injections:`([
  (comment)
  (single_line_comment)
] @injection.content
  (#set! injection.language "comment"))
`,locals:`; Scopes
; ------

[
  (stylesheet)
  (block)
  (mixin_statement)
  (function_statement)
  (each_statement)
  (for_statement)
  (include_statement)
] @local.scope

; Definitions
; -----------

(parameter
  name: (variable) @local.definition.parameter)

(variable_declaration
  name: (variable) @local.definition.var)

(each_statement
  (variable) @local.definition.var)

(for_statement
  variable: (variable) @local.definition.var)

; References
; ----------

(variable) @local.reference
`,tags:`(mixin_statement
  name: (identifier) @name) @definition.macro

(function_statement
  name: (identifier) @name) @definition.function

(stylesheet
  (variable_declaration
    name: (variable) @name) @definition.constant)

(stylesheet
  (rule_set
    selectors: (selectors
      (placeholder_selector
        name: (placeholder_name) @name))) @definition.class)

(include_statement
  name: [
    (identifier) @name
    (namespaced_name
      name: (identifier) @name)
  ]) @reference.call

(call_expression
  function: [
    (identifier) @name
    (namespaced_name
      name: (identifier) @name)
  ]) @reference.call

(extend_statement
  (selectors
    (placeholder_selector
      name: (placeholder_name) @name))) @reference.class
`,folds:`[
  (block)
  (map)
  (arguments)
  (parameters)
  (comment)
] @fold
`}},sql:{wasm:"tree-sitter-sql.wasm",title:"SQL",scope:"source.sql",fileTypes:["sql","pgsql","psql","mysql","sqlite"],injectionRegex:"^(sql|pgsql|postgres(ql)?|psql|mysql|sqlite3?|plpgsql)$",queries:{highlights:`; Highlights for SQL.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Words that are keywords but lexed as names: in their own nodes, and in
; runs of plain tokens (\`GRANT ...\`, \`CREATE SEQUENCE ...\`, \`VACUUM ...\`)
; when they are SQL keywords. The list is generated by
; script/update-keywords.py.
[
  (keyword)
  (object_kind)
  (command)
] @keyword

; soft keywords: begin
([
  (create_statement
    (identifier) @keyword)
  (alter_statement
    (identifier) @keyword)
  (drop_statement
    (identifier) @keyword)
  (other_statement
    (identifier) @keyword)
  (transaction_statement
    (identifier) @keyword)
  (set_statement
    (identifier) @keyword)
  (alter_table_action
    (identifier) @keyword)
  (alter_column
    (identifier) @keyword)
  (comment_statement
    (identifier) @keyword)
  (token_group
    (identifier) @keyword)
  (json_clauses
    (identifier) @keyword)
]
  (#any-of? @keyword
    "abort" "absent" "absolute" "access" "action" "add" "admin" "after"
    "aggregate" "all" "also" "alter" "always" "analyse" "analyze" "and" "any"
    "apply" "array" "as" "asc" "asensitive" "assignment" "asymmetric" "at"
    "atomic" "attach" "attribute" "authorization" "auto_increment"
    "autoincrement" "backward" "before" "begin" "between" "bigint" "binary"
    "both" "breadth" "btree" "buffers" "by" "bypassrls" "cache" "call"
    "called" "cascade" "cascaded" "case" "cast" "catalog" "chain" "change"
    "character" "characteristics" "charset" "check" "checkpoint" "class"
    "close" "cluster" "collate" "collation" "column" "columns" "comment"
    "comments" "commit" "committed" "compression" "concurrently" "conditional"
    "configuration" "conflict" "connect" "connection" "constraint"
    "constraints" "content" "continue" "conversion" "copy" "cost" "costs"
    "create" "createdb" "createrole" "cross" "csv" "cube" "current" "cursor"
    "cycle" "database" "databases" "deallocate" "declare" "default" "defaults"
    "deferrable" "deferred" "definer" "delayed" "delete" "delimiter"
    "delimiters" "depends" "depth" "desc" "describe" "detach" "dictionary"
    "disable" "discard" "distinct" "div" "do" "document" "domain" "drop"
    "duplicate" "each" "else" "empty" "enable" "encoding" "encrypted" "end"
    "enforced" "engine" "enum" "error" "escape" "event" "except" "exclude"
    "excluding" "exclusive" "exec" "execute" "exists" "explain" "expression"
    "extension" "external" "fail" "false" "family" "fetch" "filter" "finalize"
    "first" "flush" "following" "for" "force" "force_not_null" "force_null"
    "force_quote" "foreign" "format" "forward" "freeze" "from" "full"
    "fulltext" "function" "functions" "generated" "generic_plan" "glob"
    "global" "grant" "granted" "grants" "group" "grouping" "groups" "handler"
    "hash" "having" "header" "high_priority" "hold" "identity" "if" "ignore"
    "ilike" "immediate" "immutable" "implicit" "import" "in" "include"
    "including" "increment" "indent" "index" "indexed" "inherit" "inherits"
    "initially" "inline" "inner" "inout" "input" "insensitive" "insert"
    "instead" "intersect" "into" "invisible" "invoker" "is" "isnull"
    "isolation" "join" "json" "keep" "keys" "kill" "label" "language" "large"
    "last" "lateral" "leading" "leakproof" "left" "level" "like" "limit"
    "listen" "load" "local" "location" "lock" "locked" "logged" "login"
    "low_priority" "main" "mapping" "match" "matched" "materialized"
    "maxvalue" "merge" "method" "minus" "minvalue" "mod" "mode" "modify"
    "move" "names" "natural" "new" "next" "nfc" "nfd" "nfkc" "nfkd" "no"
    "nologin" "none" "normalized" "not" "nothing" "notify" "notnull" "nowait"
    "null" "nulls" "object" "of" "off" "offset" "oids" "old" "omit" "on"
    "only" "operator" "optimize" "option" "options" "or" "order" "ordinality"
    "others" "out" "outer" "over" "overlaps" "overriding" "owned" "owner"
    "parallel" "parser" "partial" "partition" "passing" "password" "period"
    "permissive" "persist" "placing" "plain" "plan" "plans" "policy" "pragma"
    "preceding" "precision" "prepare" "prepared" "preserve" "primary" "prior"
    "privileges" "procedural" "procedure" "procedures" "processlist" "program"
    "provider" "public" "publication" "qualify" "query" "quick" "quotes"
    "range" "read" "reassign" "recursive" "ref" "references" "referencing"
    "refresh" "regexp" "reindex" "relative" "release" "rename" "repack"
    "repair" "repeatable" "replace" "replica" "replication" "reset" "respect"
    "restart" "restrict" "restrictive" "return" "returning" "returns" "revoke"
    "right" "rlike" "role" "rollback" "rollup" "routine" "routines" "row"
    "rows" "rule" "savepoint" "scalar" "schema" "schemas" "scroll" "search"
    "security" "select" "separator" "sequence" "sequences" "serializable"
    "server" "session" "set" "setof" "sets" "settings" "share" "show"
    "similar" "simple" "skip" "snapshot" "some" "source" "spatial" "stable"
    "start" "statement" "statistics" "status" "stdin" "stdout" "storage"
    "stored" "straight_join" "strict" "subscription" "summary" "superuser"
    "support" "symmetric" "sysid" "system" "table" "tables" "tablesample"
    "tablespace" "temp" "template" "temporary" "then" "ties" "timing" "to"
    "trailing" "transaction" "transform" "trigger" "true" "truncate" "trusted"
    "try_cast" "type" "types" "uescape" "unbounded" "uncommitted"
    "unconditional" "union" "unique" "unlisten" "unlock" "unlogged" "unsigned"
    "until" "update" "usage" "use" "user" "using" "vacuum" "valid" "validate"
    "validator" "values" "variables" "variadic" "varying" "verbose" "version"
    "view" "views" "virtual" "visible" "volatile" "wal" "when" "where"
    "window" "with" "within" "without" "work" "wrapper" "write" "xml" "xor"
    "yaml" "zerofill" "ABORT" "ABSENT" "ABSOLUTE" "ACCESS" "ACTION" "ADD"
    "ADMIN" "AFTER" "AGGREGATE" "ALL" "ALSO" "ALTER" "ALWAYS" "ANALYSE"
    "ANALYZE" "AND" "ANY" "APPLY" "ARRAY" "AS" "ASC" "ASENSITIVE" "ASSIGNMENT"
    "ASYMMETRIC" "AT" "ATOMIC" "ATTACH" "ATTRIBUTE" "AUTHORIZATION"
    "AUTO_INCREMENT" "AUTOINCREMENT" "BACKWARD" "BEFORE" "BEGIN" "BETWEEN"
    "BIGINT" "BINARY" "BOTH" "BREADTH" "BTREE" "BUFFERS" "BY" "BYPASSRLS"
    "CACHE" "CALL" "CALLED" "CASCADE" "CASCADED" "CASE" "CAST" "CATALOG"
    "CHAIN" "CHANGE" "CHARACTER" "CHARACTERISTICS" "CHARSET" "CHECK"
    "CHECKPOINT" "CLASS" "CLOSE" "CLUSTER" "COLLATE" "COLLATION" "COLUMN"
    "COLUMNS" "COMMENT" "COMMENTS" "COMMIT" "COMMITTED" "COMPRESSION"
    "CONCURRENTLY" "CONDITIONAL" "CONFIGURATION" "CONFLICT" "CONNECT"
    "CONNECTION" "CONSTRAINT" "CONSTRAINTS" "CONTENT" "CONTINUE" "CONVERSION"
    "COPY" "COST" "COSTS" "CREATE" "CREATEDB" "CREATEROLE" "CROSS" "CSV"
    "CUBE" "CURRENT" "CURSOR" "CYCLE" "DATABASE" "DATABASES" "DEALLOCATE"
    "DECLARE" "DEFAULT" "DEFAULTS" "DEFERRABLE" "DEFERRED" "DEFINER" "DELAYED"
    "DELETE" "DELIMITER" "DELIMITERS" "DEPENDS" "DEPTH" "DESC" "DESCRIBE"
    "DETACH" "DICTIONARY" "DISABLE" "DISCARD" "DISTINCT" "DIV" "DO" "DOCUMENT"
    "DOMAIN" "DROP" "DUPLICATE" "EACH" "ELSE" "EMPTY" "ENABLE" "ENCODING"
    "ENCRYPTED" "END" "ENFORCED" "ENGINE" "ENUM" "ERROR" "ESCAPE" "EVENT"
    "EXCEPT" "EXCLUDE" "EXCLUDING" "EXCLUSIVE" "EXEC" "EXECUTE" "EXISTS"
    "EXPLAIN" "EXPRESSION" "EXTENSION" "EXTERNAL" "FAIL" "FALSE" "FAMILY"
    "FETCH" "FILTER" "FINALIZE" "FIRST" "FLUSH" "FOLLOWING" "FOR" "FORCE"
    "FORCE_NOT_NULL" "FORCE_NULL" "FORCE_QUOTE" "FOREIGN" "FORMAT" "FORWARD"
    "FREEZE" "FROM" "FULL" "FULLTEXT" "FUNCTION" "FUNCTIONS" "GENERATED"
    "GENERIC_PLAN" "GLOB" "GLOBAL" "GRANT" "GRANTED" "GRANTS" "GROUP"
    "GROUPING" "GROUPS" "HANDLER" "HASH" "HAVING" "HEADER" "HIGH_PRIORITY"
    "HOLD" "IDENTITY" "IF" "IGNORE" "ILIKE" "IMMEDIATE" "IMMUTABLE" "IMPLICIT"
    "IMPORT" "IN" "INCLUDE" "INCLUDING" "INCREMENT" "INDENT" "INDEX" "INDEXED"
    "INHERIT" "INHERITS" "INITIALLY" "INLINE" "INNER" "INOUT" "INPUT"
    "INSENSITIVE" "INSERT" "INSTEAD" "INTERSECT" "INTO" "INVISIBLE" "INVOKER"
    "IS" "ISNULL" "ISOLATION" "JOIN" "JSON" "KEEP" "KEYS" "KILL" "LABEL"
    "LANGUAGE" "LARGE" "LAST" "LATERAL" "LEADING" "LEAKPROOF" "LEFT" "LEVEL"
    "LIKE" "LIMIT" "LISTEN" "LOAD" "LOCAL" "LOCATION" "LOCK" "LOCKED" "LOGGED"
    "LOGIN" "LOW_PRIORITY" "MAIN" "MAPPING" "MATCH" "MATCHED" "MATERIALIZED"
    "MAXVALUE" "MERGE" "METHOD" "MINUS" "MINVALUE" "MOD" "MODE" "MODIFY"
    "MOVE" "NAMES" "NATURAL" "NEW" "NEXT" "NFC" "NFD" "NFKC" "NFKD" "NO"
    "NOLOGIN" "NONE" "NORMALIZED" "NOT" "NOTHING" "NOTIFY" "NOTNULL" "NOWAIT"
    "NULL" "NULLS" "OBJECT" "OF" "OFF" "OFFSET" "OIDS" "OLD" "OMIT" "ON"
    "ONLY" "OPERATOR" "OPTIMIZE" "OPTION" "OPTIONS" "OR" "ORDER" "ORDINALITY"
    "OTHERS" "OUT" "OUTER" "OVER" "OVERLAPS" "OVERRIDING" "OWNED" "OWNER"
    "PARALLEL" "PARSER" "PARTIAL" "PARTITION" "PASSING" "PASSWORD" "PERIOD"
    "PERMISSIVE" "PERSIST" "PLACING" "PLAIN" "PLAN" "PLANS" "POLICY" "PRAGMA"
    "PRECEDING" "PRECISION" "PREPARE" "PREPARED" "PRESERVE" "PRIMARY" "PRIOR"
    "PRIVILEGES" "PROCEDURAL" "PROCEDURE" "PROCEDURES" "PROCESSLIST" "PROGRAM"
    "PROVIDER" "PUBLIC" "PUBLICATION" "QUALIFY" "QUERY" "QUICK" "QUOTES"
    "RANGE" "READ" "REASSIGN" "RECURSIVE" "REF" "REFERENCES" "REFERENCING"
    "REFRESH" "REGEXP" "REINDEX" "RELATIVE" "RELEASE" "RENAME" "REPACK"
    "REPAIR" "REPEATABLE" "REPLACE" "REPLICA" "REPLICATION" "RESET" "RESPECT"
    "RESTART" "RESTRICT" "RESTRICTIVE" "RETURN" "RETURNING" "RETURNS" "REVOKE"
    "RIGHT" "RLIKE" "ROLE" "ROLLBACK" "ROLLUP" "ROUTINE" "ROUTINES" "ROW"
    "ROWS" "RULE" "SAVEPOINT" "SCALAR" "SCHEMA" "SCHEMAS" "SCROLL" "SEARCH"
    "SECURITY" "SELECT" "SEPARATOR" "SEQUENCE" "SEQUENCES" "SERIALIZABLE"
    "SERVER" "SESSION" "SET" "SETOF" "SETS" "SETTINGS" "SHARE" "SHOW"
    "SIMILAR" "SIMPLE" "SKIP" "SNAPSHOT" "SOME" "SOURCE" "SPATIAL" "STABLE"
    "START" "STATEMENT" "STATISTICS" "STATUS" "STDIN" "STDOUT" "STORAGE"
    "STORED" "STRAIGHT_JOIN" "STRICT" "SUBSCRIPTION" "SUMMARY" "SUPERUSER"
    "SUPPORT" "SYMMETRIC" "SYSID" "SYSTEM" "TABLE" "TABLES" "TABLESAMPLE"
    "TABLESPACE" "TEMP" "TEMPLATE" "TEMPORARY" "THEN" "TIES" "TIMING" "TO"
    "TRAILING" "TRANSACTION" "TRANSFORM" "TRIGGER" "TRUE" "TRUNCATE" "TRUSTED"
    "TRY_CAST" "TYPE" "TYPES" "UESCAPE" "UNBOUNDED" "UNCOMMITTED"
    "UNCONDITIONAL" "UNION" "UNIQUE" "UNLISTEN" "UNLOCK" "UNLOGGED" "UNSIGNED"
    "UNTIL" "UPDATE" "USAGE" "USE" "USER" "USING" "VACUUM" "VALID" "VALIDATE"
    "VALIDATOR" "VALUES" "VARIABLES" "VARIADIC" "VARYING" "VERBOSE" "VERSION"
    "VIEW" "VIEWS" "VIRTUAL" "VISIBLE" "VOLATILE" "WAL" "WHEN" "WHERE"
    "WINDOW" "WITH" "WITHIN" "WITHOUT" "WORK" "WRAPPER" "WRITE" "XML" "XOR"
    "YAML" "ZEROFILL"))

; soft keywords: end

; Names
; -----

; Tables, views and other relations.
(object_reference
  name: (identifier) @type)

(object_reference
  schema: (identifier) @module)

(object_reference
  database: (identifier) @module)

(column_reference
  name: (identifier) @property)

(column_reference
  schema: (identifier) @module)

(column_reference
  database: (identifier) @module)

(field_selection
  field: (identifier) @property)

(column_definition
  name: (identifier) @property)

(column_list
  (identifier) @property)

(assignment
  left: (identifier) @property)

(alter_column
  name: (identifier) @property)

(drop_column
  name: (identifier) @property)

(rename
  old: (identifier) @property)

(rename
  new: (identifier) @property)

(cte
  name: (identifier) @type)

(type
  name: (identifier) @type)

(type
  schema: (identifier) @module)

((type
  name: (identifier) @type.builtin)
  (#any-of? @type.builtin
    "bigint" "bigserial" "bit" "blob" "bool" "boolean" "box" "bytea" "char"
    "character" "cidr" "circle" "date" "datetime" "decimal" "double" "float"
    "float4" "float8" "inet" "int" "int2" "int4" "int8" "integer" "interval"
    "json" "jsonb" "line" "lseg" "macaddr" "money" "nchar" "numeric"
    "nvarchar" "oid" "path" "point" "polygon" "real" "record" "regclass"
    "serial" "smallint" "smallserial" "text" "time" "timestamp" "timestamptz"
    "timetz" "tinyint" "tsquery" "tsvector" "uuid" "varbinary" "varchar"
    "void" "xml" "BIGINT" "BIGSERIAL" "BIT" "BLOB" "BOOL" "BOOLEAN" "BYTEA"
    "CHAR" "CHARACTER" "DATE" "DATETIME" "DECIMAL" "DOUBLE" "FLOAT" "INT"
    "INTEGER" "INTERVAL" "JSON" "JSONB" "NCHAR" "NUMERIC" "NVARCHAR" "REAL"
    "SERIAL" "SMALLINT" "TEXT" "TIME" "TIMESTAMP" "TIMESTAMPTZ" "TINYINT"
    "UUID" "VARBINARY" "VARCHAR" "XML"))

(function_parameter
  name: (identifier) @variable.parameter)

(named_argument
  name: (identifier) @variable.parameter)

(parameter) @variable.parameter

; Functions
; ---------

(function_call
  name: (object_reference
    name: (identifier) @function.call))

(create_function_statement
  name: (object_reference
    name: (identifier) @function))

(create_trigger_statement
  name: (object_reference
    name: (identifier) @function))

(trigger_event
  (identifier) @property)

((identifier) @function.builtin
  (#any-of? @function.builtin
    "current_date" "current_time" "current_timestamp" "current_user"
    "current_role" "current_catalog" "current_schema" "session_user"
    "localtime" "localtimestamp" "CURRENT_DATE" "CURRENT_TIME"
    "CURRENT_TIMESTAMP" "CURRENT_USER" "CURRENT_ROLE" "CURRENT_CATALOG"
    "CURRENT_SCHEMA" "SESSION_USER" "LOCALTIME" "LOCALTIMESTAMP"))

; Literals
; --------

(comment) @comment

[
  (string)
  (dollar_quoted_string)
] @string

(copy_data) @string.special

(number) @number

; Shell commands
; --------------

[
  (meta_command)
  (dot_command)
] @keyword.directive

; Operators and punctuation
; -------------------------

; \`*\` is multiplication only in a binary expression; in \`count(*)\` and \`t.*\`
; it is \`all_columns\`.
(binary_expression
  operator: "*" @operator)

[
  "=" "<" ">" "<=" ">=" "<>" "!=" "==" "<=>" "+" "-" "/" "%" "^" "||"
  "~" "&&" "::" ":=" "=>"
  (operator)
] @operator

[
  "(" ")" "[" "]"
] @punctuation.bracket

[
  "," "." ";" ":"
] @punctuation.delimiter

[
  "AND" "OR" "NOT" "XOR" "IN" "IS" "LIKE" "ILIKE" "GLOB" "REGEXP" "RLIKE"
  "MATCH" "SIMILAR" "BETWEEN" "SYMMETRIC" "ASYMMETRIC" "ESCAPE" "ISNULL"
  "NOTNULL" "EXISTS" "ANY" "SOME" "DIV" "MOD" "OVERLAPS"
] @keyword.operator

[
  "CASE" "WHEN" "THEN" "ELSE"
] @keyword.conditional

[
  "FUNCTION" "PROCEDURE" "RETURNS" "RETURN"
] @keyword.function

[
  "WITH TIME ZONE" "WITHOUT TIME ZONE" "%TYPE" "%ROWTYPE"
] @keyword.type

; keywords: begin
[
  "ABORT" "ADD" "AFTER" "ALL" "ALTER" "ARRAY" "AS" "ASC" "AT" "ATOMIC"
  "ATTACH" "AUTHORIZATION" "BEGIN" "BOTH" "BY" "CALL" "CASCADE" "CAST"
  "CHARACTER" "CHECK" "COLLATE" "COLLATION" "COLUMN" "COMMENT" "COMMIT"
  "CONCURRENTLY" "CONFLICT" "CONSTRAINT" "COPY" "CREATE" "CROSS" "CURRENT"
  "CYCLE" "DATA" "DATABASE" "DECLARE" "DEFAULT" "DEFERRABLE" "DELETE" "DESC"
  "DISTINCT" "DO" "DROP" "DUPLICATE" "END" "EXCEPT" "EXCLUDE" "EXECUTE"
  "EXPLAIN" "FAIL" "FALSE" "FETCH" "FILTER" "FIRST" "FOLLOWING" "FOR" "FORCE"
  "FOREIGN" "FROM" "FULL" "FULLTEXT" "GENERATED" "GLOBAL" "GROUP" "GROUPING"
  "GROUPS" "HAVING" "IF" "IGNORE" "INCLUDE" "INDEX" "INDEXED" "INHERITS"
  "INITIALLY" "INNER" "INOUT" "INSERT" "INTERSECT" "INTO" "JOIN" "JSON" "KEY"
  "KEYS" "LANGUAGE" "LAST" "LATERAL" "LEADING" "LEFT" "LIMIT" "LOCAL" "LOCKED"
  "MATERIALIZED" "MERGE" "MINUS" "NATURAL" "NEXT" "NO" "NOTHING" "NOWAIT"
  "NULL" "NULLS" "OBJECT" "OF" "OFF" "OFFSET" "ON" "ONLY" "OPERATOR" "OPTION"
  "OPTIONS" "ORDER" "ORDINALITY" "OTHERS" "OUT" "OUTER" "OVER" "OVERRIDING"
  "PARTITION" "PERIOD" "PLACING" "PRAGMA" "PRECEDING" "PRECISION" "PREPARE"
  "PRIMARY" "QUALIFY" "RANGE" "RECURSIVE" "REFERENCES" "REFERENCING" "RENAME"
  "REPEATABLE" "REPLACE" "RESPECT" "RESTRICT" "RETURNING" "RIGHT" "ROLLBACK"
  "ROLLUP" "ROW" "ROWS" "SCALAR" "SCHEMA" "SEARCH" "SELECT" "SERVER" "SESSION"
  "SET" "SETOF" "SETS" "SHARE" "SKIP" "SPATIAL" "STDIN" "STRAIGHT_JOIN"
  "STRICT" "SYSTEM" "TABLE" "TABLESAMPLE" "TABLESPACE" "TEMP" "TEMPORARY"
  "TIES" "TIME" "TO" "TRAILING" "TRIGGER" "TRUE" "TRUNCATE" "TYPE" "UESCAPE"
  "UNBOUNDED" "UNION" "UNIQUE" "UNLOGGED" "UPDATE" "USE" "USER" "USING"
  "VALUE" "VALUES" "VARIADIC" "VARYING" "VIEW" "VIRTUAL" "WHERE" "WINDOW"
  "WITH" "WITHIN" "WITHOUT" "ZONE"
] @keyword

; keywords: end

; Overrides
; ---------

; \`END\` closes a CASE as well as a block or a transaction.
(case_expression
  "END" @keyword.conditional)

; Literals that are single keywords.
(boolean) @boolean

(null) @constant.builtin

(all_columns) @character.special
`,injections:`; Injections for SQL: the bodies of functions and DO blocks written in SQL,
; PL/pgSQL or PL/Python.
;
; PL/pgSQL is not SQL, but its statements are, so highlighting it as SQL
; marks most of it correctly. LANGUAGE can come before or after the body.

; CREATE FUNCTION ... AS $$ ... $$ LANGUAGE sql
(create_function_statement
  body: (dollar_quoted_string
    (string_content) @injection.content)
  language: (identifier) @_language
  (#match? @_language "^[\\"]?([sS][qQ][lL]|[pP][lL][pP][gG][sS][qQ][lL])[\\"]?$")
  (#set! injection.language "sql"))

(create_function_statement
  language: (identifier) @_language
  body: (dollar_quoted_string
    (string_content) @injection.content)
  (#match? @_language "^[\\"]?([sS][qQ][lL]|[pP][lL][pP][gG][sS][qQ][lL])[\\"]?$")
  (#set! injection.language "sql"))

(create_function_statement
  body: (dollar_quoted_string
    (string_content) @injection.content)
  language: (identifier) @_language
  (#match? @_language "^[\\"]?[pP][lL][pP][yY][tT][hH][oO][nN]3?[uU]?[\\"]?$")
  (#set! injection.language "python"))

(create_function_statement
  language: (identifier) @_language
  body: (dollar_quoted_string
    (string_content) @injection.content)
  (#match? @_language "^[\\"]?[pP][lL][pP][yY][tT][hH][oO][nN]3?[uU]?[\\"]?$")
  (#set! injection.language "python"))

; DO $$ ... $$, whose language is PL/pgSQL unless it says otherwise.
(do_statement
  !language
  body: (dollar_quoted_string
    (string_content) @injection.content)
  (#set! injection.language "sql"))

(do_statement
  language: (identifier) @_language
  body: (dollar_quoted_string
    (string_content) @injection.content)
  (#match? @_language "^[\\"]?([sS][qQ][lL]|[pP][lL][pP][gG][sS][qQ][lL])[\\"]?$")
  (#set! injection.language "sql"))

(do_statement
  body: (dollar_quoted_string
    (string_content) @injection.content)
  language: (identifier) @_language
  (#match? @_language "^[\\"]?([sS][qQ][lL]|[pP][lL][pP][gG][sS][qQ][lL])[\\"]?$")
  (#set! injection.language "sql"))
`,tags:`(create_table_statement
  name: (object_reference
    name: (identifier) @name)) @definition.class

(create_view_statement
  name: (object_reference
    name: (identifier) @name)) @definition.class

(create_type_statement
  name: (object_reference
    name: (identifier) @name)) @definition.type

(create_function_statement
  name: (object_reference
    name: (identifier) @name)) @definition.function

(create_trigger_statement
  name: (object_reference
    name: (identifier) @name)) @definition.function

(create_index_statement
  name: (object_reference
    name: (identifier) @name)) @definition.constant

(cte
  name: (identifier) @name) @definition.class

(function_call
  name: (object_reference
    name: (identifier) @name)) @reference.call

(table_reference
  name: (object_reference
    name: (identifier) @name)) @reference.class
`,folds:`[
  (select_statement)
  (insert_statement)
  (update_statement)
  (delete_statement)
  (merge_statement)
  (create_table_statement)
  (create_view_statement)
  (create_function_statement)
  (create_trigger_statement)
  (create_statement)
  (alter_table_statement)
  (table_elements)
  (cte)
  (subquery)
  (parenthesized_query)
  (case_expression)
  (atomic_block)
  (token_group)
  (dollar_quoted_string)
  (copy_data)
  (comment)
] @fold
`}},swift:{wasm:"tree-sitter-swift.wasm",title:"Swift",scope:"source.swift",fileTypes:["swift"],injectionRegex:"^swift$",queries:{highlights:`; Highlights for Swift.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Types
; -----

(type_identifier) @type

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "Int" "Int8" "Int16" "Int32" "Int64" "Int128" "UInt" "UInt8" "UInt16"
    "UInt32" "UInt64" "UInt128" "Float" "Float16" "Float80" "Double" "Bool"
    "String" "Character" "Substring" "Void" "Never" "Any" "AnyObject"
    "Optional" "Array" "Dictionary" "Set"))

((type_identifier) @type.builtin
  (#eq? @type.builtin "Self"))

((identifier) @type.builtin
  (#eq? @type.builtin "Self"))

; Capitalized names in expressions are usually types: \`String(x)\`, \`Foo.bar\`.
((identifier) @type
  (#match? @type "^[A-Z]"))

(metatype_type
  kind: _ @keyword.type)

; Comments
; --------

(comment) @comment
(multiline_comment) @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^///"))

((multiline_comment) @comment.documentation
  (#match? @comment.documentation "^/\\\\*\\\\*"))

(shebang) @keyword.directive

; Literals
; --------

[
  (string_literal)
  (multiline_string_literal)
  (raw_string_literal)
] @string

(regex_literal) @string.regexp

(escape_sequence) @string.escape

(integer_literal) @number
(float_literal) @number.float
(version) @number.float
(boolean_literal) @boolean
(nil_literal) @constant.builtin

; Variables and parameters
; ------------------------

(self_expression) @variable.builtin
(super_expression) @variable.builtin

((identifier) @variable.builtin
  (#match? @variable.builtin "^\\\\$[0-9]+$"))

(parameter
  name: (identifier) @variable.parameter)

(closure_parameter
  name: (identifier) @variable.parameter)

; Argument labels, parameter external names and tuple labels.
(argument
  label: (identifier) @label)

(tuple_element
  label: (identifier) @label)

(tuple_pattern_element
  label: (identifier) @label)

(parameter
  external_name: (identifier) @label)

(closure_parameter
  external_name: (identifier) @label)

(enum_case_parameter
  external_name: (identifier) @label)

(enum_case_parameter
  name: (identifier) @variable.parameter)

(tuple_type_element
  name: (identifier) @variable.parameter)

(argument_names
  name: (identifier) @label)

(labeled_trailing_closure
  label: (identifier) @label)

(labeled_statement
  label: (identifier) @label)

(break_statement
  label: (identifier) @label)

(continue_statement
  label: (identifier) @label)

(attribute_argument
  label: (identifier) @label)

; Properties
; ----------

(member_expression
  name: (identifier) @property)

(implicit_member_expression
  name: (identifier) @constant)

(pattern_binding
  pattern: (identifier) @variable)

(member_block
  (variable_declaration
    binding: (pattern_binding
      pattern: (identifier) @property)))

(key_path_expression
  member: (identifier) @property)

(enum_case_element
  name: (identifier) @constant)

(enum_case_pattern
  name: (identifier) @constant)

; Functions
; ---------

(function_declaration
  name: (identifier) @function)

(function_declaration
  name: (operator) @operator)

(macro_declaration
  name: (identifier) @function.macro)

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (member_expression
    name: (identifier) @function.method.call))

(call_expression
  function: (specialize_expression
    expression: (identifier) @function.call))

(function_reference
  function: (identifier) @function.call)

(function_reference
  function: (member_expression
    name: (identifier) @function.method.call))

; \`String(x)\`, \`Foo.Bar(x)\`: initializer calls.
((call_expression
  function: (identifier) @constructor)
  (#match? @constructor "^[A-Z]"))

((call_expression
  function: (member_expression
    name: (identifier) @constructor))
  (#match? @constructor "^[A-Z]"))

; \`.init(...)\`, \`super.init()\`, \`Foo.init\`
((member_expression
  name: (identifier) @constructor)
  (#eq? @constructor "init"))

((implicit_member_expression
  name: (identifier) @constructor)
  (#eq? @constructor "init"))

((member_expression
  name: (identifier) @variable.builtin)
  (#eq? @variable.builtin "self"))

(macro_expansion) @function.macro

(macro_expansion_declaration
  macro: (macro_expansion) @function.macro)

; Attributes
; ----------

(attribute
  "@" @attribute
  name: (_) @attribute)

(attribute
  name: (member_type
    (type_identifier) @attribute))

(attribute
  name: (generic_type
    name: (type_identifier) @attribute))

; Declarations of types
; ---------------------

(typealias_declaration
  name: (type_identifier) @type.definition)

(associatedtype_declaration
  name: (type_identifier) @type.definition)

(precedence_group_declaration
  name: (identifier) @type)

(precedence_group_attribute
  name: (identifier) @property)

(precedence_group_attribute
  value: (identifier) @constant)

(operator_declaration
  precedence_group: (identifier) @type)

(import_path
  (identifier) @module)

; Keywords
; --------

[
  "import"
  "typealias"
  "associatedtype"
  "operator"
  "precedencegroup"
  "let"
  "var"
  "subscript"
  "macro"
  "where"
  "in"
  "defer"
  "fallthrough"
] @keyword

[
  "struct"
  "class"
  "actor"
  "enum"
  "protocol"
  "extension"
  "some"
  "any"
] @keyword.type

[
  "func"
] @keyword.function

[
  "init"
  "deinit"
] @constructor

[
  "as"
  "is"
] @keyword.operator

[
  "return"
] @keyword.return

[
  "if"
  "else"
  "guard"
  "switch"
  "case"
  "default"
] @keyword.conditional

[
  "for"
  "while"
  "repeat"
  "break"
  "continue"
] @keyword.repeat

[
  "throw"
  "throws"
  "rethrows"
  "try"
  "catch"
  "do"
] @keyword.exception

[
  "async"
  "await"
] @keyword.coroutine

; \`repeat each x\` is a pack expansion, not a loop.
(pack_expansion_expression
  "repeat" @keyword)

(pack_expansion_type
  "repeat" @keyword)

[
  "each"
  "consume"
  "copy"
  "unsafe"
] @keyword

(modifier) @keyword.modifier
(type_specifier) @keyword.modifier

(capture_item
  specifier: _ @keyword.modifier)

(accessor
  [
    "get"
    "set"
    "willSet"
    "didSet"
    "_read"
    "_modify"
    "unsafeAddress"
    "unsafeMutableAddress"
    "borrow"
    "mutate"
    "mutating"
    "nonmutating"
    "__consuming"
    "borrowing"
    "consuming"
  ] @keyword)

(import_declaration
  kind: _ @keyword.type)

(generic_parameter
  [
    "each"
    "let"
  ] @keyword)

[
  "#if"
  "#elseif"
  "#else"
  "#endif"
] @keyword.directive

[
  "#available"
  "#unavailable"
] @keyword

(wildcard) @variable.builtin

; Operators
; ---------

[
  "!" "!=" "!==" "%" "%=" "&" "&&" "&*" "&*=" "&+" "&+=" "&-" "&-=" "&<<"
  "&<<=" "&=" "&>>" "&>>=" "*" "*=" "+" "+=" "-" "-=" "->" "..." "..<" "/"
  "/=" "<" "<<" "<<=" "<=" "=" "==" "===" ">" ">=" ">>" ">>=" "?" "??" "^"
  "^=" "|" "|=" "||" "~" "~=" ".==" ".!=" ".<" ".<=" ".>" ".>="
] @operator

(custom_operator) @operator
(operator) @operator

(key_path_expression
  "\\\\" @operator)

; Punctuation
; -----------

[
  "(" ")" "[" "]" "{" "}"
] @punctuation.bracket

[
  ";" "," "." ":"
] @punctuation.delimiter

; Generic angle brackets are brackets, not comparisons.
(type_arguments
  [
    "<"
    ">"
  ] @punctuation.bracket)

(generic_parameter_clause
  [
    "<"
    ">"
  ] @punctuation.bracket)

(primary_associated_types
  [
    "<"
    ">"
  ] @punctuation.bracket)

; Interpolation delimiters, \`\\(\` and \`)\`.
(interpolation
  "\\\\(" @punctuation.special
  ")" @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

((multiline_comment) @injection.content
  (#set! injection.language "comment"))

((regex_literal) @injection.content
  (#set! injection.language "regex"))
`,locals:`; Scopes
; ------

[
  (source_file)
  (block)
  (closure_expression)
  (function_declaration)
  (initializer_declaration)
  (subscript_declaration)
  (accessor)
  (member_block)
  (if_statement)
  (guard_statement)
  (for_statement)
  (while_statement)
  (switch_case)
  (catch_clause)
] @local.scope

; Definitions
; -----------

(pattern_binding
  pattern: (identifier) @local.definition.var)

(pattern_binding
  pattern: (tuple_pattern
    element: (identifier) @local.definition.var))

(optional_binding_condition
  pattern: (identifier) @local.definition.var)

(value_binding_pattern
  pattern: (identifier) @local.definition.var)

(for_statement
  pattern: (identifier) @local.definition.var)

(function_declaration
  name: (identifier) @local.definition.function)

(parameter
  name: (identifier) @local.definition.parameter)

(closure_parameter
  name: (identifier) @local.definition.parameter)

(generic_parameter
  name: (type_identifier) @local.definition.type)

; References
; ----------

(identifier) @local.reference
`,tags:`(class_declaration
  name: (type_identifier) @name) @definition.class

(struct_declaration
  name: (type_identifier) @name) @definition.class

(actor_declaration
  name: (type_identifier) @name) @definition.class

(enum_declaration
  name: (type_identifier) @name) @definition.enum

(protocol_declaration
  name: (type_identifier) @name) @definition.interface

(extension_declaration
  type: (_) @name) @definition.class

(typealias_declaration
  name: (type_identifier) @name) @definition.type

(associatedtype_declaration
  name: (type_identifier) @name) @definition.type

(function_declaration
  name: (_) @name) @definition.function

(macro_declaration
  name: (identifier) @name) @definition.macro

(member_block
  (function_declaration
    name: (_) @name) @definition.method)

(enum_case_element
  name: (identifier) @name) @definition.constant

(member_block
  (variable_declaration
    binding: (pattern_binding
      pattern: (identifier) @name)) @definition.field)

(call_expression
  function: [
    (identifier) @name
    (member_expression
      name: (identifier) @name)
  ]) @reference.call
`,folds:`[
  (block)
  (member_block)
  (accessor_block)
  (closure_expression)
  (switch_statement)
  (switch_case)
  (if_config)
  (argument_list)
  (parameter_clause)
  (array_literal)
  (dictionary_literal)
  (multiline_string_literal)
  (multiline_comment)
  (import_declaration)
] @fold
`}},toml:{wasm:"tree-sitter-toml.wasm",title:"TOML",scope:"source.toml",fileTypes:["toml","Cargo.lock","Pipfile","poetry.lock","uv.lock"],injectionRegex:"^toml$",queries:{highlights:`; Highlights for TOML.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. The innermost capture wins
; over the ones around it.

; Values
; ------

[
  (string)
  (literal_string)
] @string

(escape_sequence) @string.escape

[
  (integer)
  (float)
] @number

(boolean) @boolean

[
  (offset_date_time)
  (local_date_time)
  (local_date)
  (local_time)
] @string.special

; Keys
; ----

[
  (bare_key)
  (quoted_key)
] @property

; The keys of a table header name the table.
(table
  name: [
    (bare_key)
    (quoted_key)
  ] @type)

(table
  name: (dotted_key
    [
      (bare_key)
      (quoted_key)
    ] @type))

(table_array_element
  name: [
    (bare_key)
    (quoted_key)
  ] @type)

(table_array_element
  name: (dotted_key
    [
      (bare_key)
      (quoted_key)
    ] @type))

; Punctuation
; -----------

[
  "["
  "]"
  "[["
  "]]"
  "{"
  "}"
] @punctuation.bracket

"=" @operator

[
  "."
  ","
] @punctuation.delimiter

(comment) @comment
`,folds:`[
  (table)
  (table_array_element)
  (array)
  (inline_table)
  (string)
  (literal_string)
] @fold
`}},typescript:{wasm:"tree-sitter-typescript.wasm",title:"TypeScript",scope:"source.ts",fileTypes:["ts","mts","cts","tsx"],injectionRegex:"^(ts|tsx|typescript)$",queries:{highlights:`; Highlights for TypeScript and JSX.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them. Keywords come before names:
; a contextual keyword used as a name (\`x.type\`, \`{ get: 1 }\`) is a name node
; with the keyword token inside it, at the same position, and the name wins.

; Punctuation
; -----------

[
  ";"
  "."
  ","
  ":"
] @punctuation.delimiter

(optional_chain) @punctuation.delimiter

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

(type_arguments
  [
    "<"
    ">"
  ] @punctuation.bracket)

(type_parameters
  [
    "<"
    ">"
  ] @punctuation.bracket)

(template_substitution
  [
    "\${"
    "}"
  ] @punctuation.special)

(template_type
  [
    "\${"
    "}"
  ] @punctuation.special)

; Operators
; ---------

[
  "-"
  "--"
  "-="
  "+"
  "++"
  "+="
  "*"
  "*="
  "**"
  "**="
  "/="
  "%"
  "%="
  "<"
  "<="
  "<<"
  "<<="
  "="
  "=="
  "==="
  "!"
  "!="
  "!=="
  "=>"
  ">"
  ">="
  ">>"
  ">>="
  ">>>"
  ">>>="
  "~"
  "^"
  "&"
  "|"
  "^="
  "&="
  "|="
  "&&"
  "||"
  "??"
  "&&="
  "||="
  "??="
  "..."
  "?"
  "-?:"
  "+?:"
  "?:"
] @operator

; \`/\` is also a regex delimiter.
(binary_expression
  operator: "/" @operator)

(ternary_expression
  [
    "?"
    ":"
  ] @keyword.conditional.ternary)

(conditional_type
  [
    "?"
    ":"
  ] @keyword.conditional.ternary)

; Keywords
; --------

[
  "as"
  "async"
  "await"
  "class"
  "const"
  "debugger"
  "declare"
  "delete"
  "extends"
  "get"
  "implements"
  "in"
  "infer"
  "instanceof"
  "is"
  "keyof"
  "let"
  "new"
  "of"
  "satisfies"
  "set"
  "typeof"
  "unique"
  "var"
  "void"
  "with"
  "using"
  "asserts"
  "out"
  "accessor"
  "target"
  "meta"
] @keyword

[
  "enum"
  "interface"
  "type"
  "namespace"
  "module"
  "global"
] @keyword.type

[
  "abstract"
  "private"
  "protected"
  "public"
  "readonly"
  "static"
  "override"
] @keyword.modifier

(override_modifier) @keyword.modifier

[
  "function"
] @keyword.function

[
  "return"
  "yield"
] @keyword.return

[
  "if"
  "else"
  "switch"
  "case"
  "default"
] @keyword.conditional

[
  "for"
  "while"
  "do"
  "break"
  "continue"
] @keyword.repeat

[
  "try"
  "catch"
  "finally"
  "throw"
] @keyword.exception

[
  "import"
  "export"
  "from"
  "require"
  "defer"
  "source"
  "assert"
] @keyword.import

(import) @keyword.import

; Names
; -----

(identifier) @variable

; Names by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z]"))

((identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

((shorthand_property_identifier) @constant
  (#match? @constant "^_*[A-Z][A-Z0-9_]+$"))

((identifier) @variable.builtin
  (#any-of? @variable.builtin
    "arguments" "module" "console" "window" "document" "globalThis"
    "require" "exports"))

((identifier) @function.builtin
  (#eq? @function.builtin "require"))

[
  (this)
  (super)
] @variable.builtin

; Properties
; ----------

(property_identifier) @property

(private_property_identifier) @property

(shorthand_property_identifier) @property

(shorthand_property_identifier_pattern) @variable

; Parameters
; ----------

(required_parameter
  pattern: (identifier) @variable.parameter)

(optional_parameter
  pattern: (identifier) @variable.parameter)

(required_parameter
  pattern: (rest_pattern
    (identifier) @variable.parameter))

(required_parameter
  pattern: (object_pattern
    (shorthand_property_identifier_pattern) @variable.parameter))

(required_parameter
  pattern: (object_pattern
    (pair_pattern
      value: (identifier) @variable.parameter)))

(required_parameter
  pattern: (array_pattern
    (identifier) @variable.parameter))

(arrow_function
  parameter: (identifier) @variable.parameter)

(catch_clause
  parameter: (identifier) @variable.parameter)

; Functions
; ---------

(function_declaration
  name: (identifier) @function)

(function_expression
  name: (identifier) @function)

(generator_function_declaration
  name: (identifier) @function)

(generator_function
  name: (identifier) @function)

(function_signature
  name: (identifier) @function)

(method_definition
  name: (property_identifier) @function.method)

(method_definition
  name: (private_property_identifier) @function.method)

(method_signature
  name: (property_identifier) @function.method)

((method_definition
  name: (property_identifier) @constructor)
  (#eq? @constructor "constructor"))

(pair
  key: (property_identifier) @function.method
  value: [
    (function_expression)
    (arrow_function)
  ])

(variable_declarator
  name: (identifier) @function
  value: [
    (function_expression)
    (arrow_function)
  ])

(assignment_expression
  left: (member_expression
    property: (property_identifier) @function.method)
  right: [
    (function_expression)
    (arrow_function)
  ])

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (member_expression
    property: [
      (property_identifier)
      (private_property_identifier)
    ] @function.method.call))

(new_expression
  constructor: (identifier) @constructor)

(new_expression
  constructor: (member_expression
    property: (property_identifier) @constructor))

(decorator
  "@" @attribute
  (identifier) @attribute)

(decorator
  (call_expression
    function: (identifier) @attribute))

(decorator
  (member_expression
    property: (property_identifier) @attribute))

(decorator
  (call_expression
    function: (member_expression
      property: (property_identifier) @attribute)))

; Types
; -----

(type_identifier) @type

(predefined_type) @type.builtin

(this_type) @variable.builtin

((type_identifier) @type.builtin
  (#any-of? @type.builtin
    "Array" "ReadonlyArray" "Promise" "Record" "Partial" "Required"
    "Readonly" "Pick" "Omit" "Exclude" "Extract" "NonNullable" "ReturnType"
    "Parameters" "InstanceType" "Awaited" "Map" "Set" "WeakMap" "WeakSet"))

(nested_type_identifier
  module: (identifier) @module)

(internal_module
  name: (identifier) @module)

(internal_module
  name: (nested_identifier
    (identifier) @module))

(module
  name: (identifier) @module)

(import_alias
  name: (identifier) @module)

(namespace_import
  (identifier) @module)

(type_predicate
  name: (identifier) @variable.parameter)

(asserts
  (identifier) @variable.parameter)

(enum_declaration
  name: (identifier) @type)

(enum_body
  name: (property_identifier) @constant)

(enum_assignment
  name: (property_identifier) @constant)

(class
  name: (type_identifier) @type)

; Labels
; ------

(statement_identifier) @label

; Literals
; --------

[
  (string)
  (template_string)
  (template_literal_type)
] @string

(escape_sequence) @string.escape

(regex) @string.regexp

(regex_flags) @character.special

(number) @number

[
  (true)
  (false)
] @boolean

[
  (null)
  (undefined)
] @constant.builtin

[
  (comment)
  (html_comment)
  (hash_bang_line)
] @comment

((comment) @comment.documentation
  (#match? @comment.documentation "^/[*][*][^*].*[*]/$"))

; JSX
; ---

(jsx_opening_element
  name: (identifier) @tag)

(jsx_closing_element
  name: (identifier) @tag)

(jsx_self_closing_element
  name: (identifier) @tag)

; Capitalized names are components.
(jsx_opening_element
  name: (identifier) @type
  (#match? @type "^[A-Z]"))

(jsx_closing_element
  name: (identifier) @type
  (#match? @type "^[A-Z]"))

(jsx_self_closing_element
  name: (identifier) @type
  (#match? @type "^[A-Z]"))

(jsx_opening_element
  name: (member_expression
    property: (property_identifier) @type))

(jsx_closing_element
  name: (member_expression
    property: (property_identifier) @type))

(jsx_self_closing_element
  name: (member_expression
    property: (property_identifier) @type))

(jsx_namespace_name
  (identifier) @tag)

(jsx_attribute
  (property_identifier) @tag.attribute)

(jsx_attribute
  (jsx_namespace_name
    (identifier) @tag.attribute))

(html_character_reference) @string.special

(jsx_opening_element
  [
    "<"
    ">"
  ] @tag.delimiter)

(jsx_closing_element
  [
    "<"
    "/"
    ">"
  ] @tag.delimiter)

(jsx_self_closing_element
  [
    "<"
    "/"
    ">"
  ] @tag.delimiter)

(jsx_expression
  [
    "{"
    "}"
  ] @punctuation.special)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

((regex_pattern) @injection.content
  (#set! injection.language "regex"))

; Tagged templates: html\`...\`, css\`...\`, sql\`...\`, graphql\`...\`
(call_expression
  function: (identifier) @injection.language
  arguments: (template_string) @injection.content
  (#any-of? @injection.language "html" "css" "sql" "graphql")
  (#set! injection.include-children))

(call_expression
  function: (identifier) @_name
  arguments: (template_string) @injection.content
  (#eq? @_name "gql")
  (#set! injection.language "graphql")
  (#set! injection.include-children))
`,locals:`; Scopes
; ------

[
  (program)
  (statement_block)
  (function_declaration)
  (function_expression)
  (generator_function_declaration)
  (generator_function)
  (arrow_function)
  (method_definition)
  (class_body)
  (for_statement)
  (for_in_statement)
  (catch_clause)
  (switch_body)
] @local.scope

; Definitions
; -----------

(variable_declarator
  name: (identifier) @local.definition.var)

(variable_declarator
  name: (object_pattern
    (shorthand_property_identifier_pattern) @local.definition.var))

(variable_declarator
  name: (object_pattern
    (pair_pattern
      value: (identifier) @local.definition.var)))

(variable_declarator
  name: (array_pattern
    (identifier) @local.definition.var))

(for_in_statement
  left: (identifier) @local.definition.var)

(required_parameter
  pattern: (identifier) @local.definition.parameter)

(optional_parameter
  pattern: (identifier) @local.definition.parameter)

(required_parameter
  pattern: (rest_pattern
    (identifier) @local.definition.parameter))

(required_parameter
  pattern: (object_pattern
    (shorthand_property_identifier_pattern) @local.definition.parameter))

(arrow_function
  parameter: (identifier) @local.definition.parameter)

(catch_clause
  parameter: (identifier) @local.definition.parameter)

(function_declaration
  name: (identifier) @local.definition.function)

(generator_function_declaration
  name: (identifier) @local.definition.function)

(class_declaration
  name: (type_identifier) @local.definition.type)

(interface_declaration
  name: (type_identifier) @local.definition.type)

(type_alias_declaration
  name: (type_identifier) @local.definition.type)

(enum_declaration
  name: (identifier) @local.definition.type)

(type_parameter
  name: (type_identifier) @local.definition.type)

(import_clause
  (identifier) @local.definition.import)

(import_specifier
  alias: (identifier) @local.definition.import)

(import_specifier
  !alias
  name: (identifier) @local.definition.import)

(namespace_import
  (identifier) @local.definition.import)

; References
; ----------

(identifier) @local.reference

(type_identifier) @local.reference

(shorthand_property_identifier) @local.reference
`,tags:`(function_declaration
  name: (identifier) @name) @definition.function

(generator_function_declaration
  name: (identifier) @name) @definition.function

(function_signature
  name: (identifier) @name) @definition.function

(variable_declarator
  name: (identifier) @name
  value: [
    (arrow_function)
    (function_expression)
  ]) @definition.function

(method_definition
  name: (property_identifier) @name) @definition.method

(method_signature
  name: (property_identifier) @name) @definition.method

(class_declaration
  name: (type_identifier) @name) @definition.class

(abstract_class_declaration
  name: (type_identifier) @name) @definition.class

(interface_declaration
  name: (type_identifier) @name) @definition.interface

(type_alias_declaration
  name: (type_identifier) @name) @definition.type

(enum_declaration
  name: (identifier) @name) @definition.enum

(internal_module
  name: (identifier) @name) @definition.module

(module
  name: (identifier) @name) @definition.module

(call_expression
  function: (identifier) @name) @reference.call

(call_expression
  function: (member_expression
    property: (property_identifier) @name)) @reference.call

(new_expression
  constructor: (identifier) @name) @reference.class

(implements_clause
  (type_identifier) @name) @reference.implementation

(extends_type_clause
  type: (type_identifier) @name) @reference.interface
`,folds:`[
  (statement_block)
  (class_body)
  (object_type)
  (interface_body)
  (enum_body)
  (switch_body)
  (switch_case)
  (object)
  (object_pattern)
  (array)
  (arguments)
  (formal_parameters)
  (named_imports)
  (export_clause)
  (template_string)
  (comment)
] @fold
`}},verilog:{wasm:"tree-sitter-verilog.wasm",title:"Verilog",scope:"source.verilog",fileTypes:["v","vh"],injectionRegex:"^(verilog|v)$",queries:{highlights:`; Highlights for Verilog.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

(escaped_identifier) @variable

; Constants by convention
; -----------------------

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]*$"))

; Comments and directives
; -----------------------

(comment) @comment

[
  "\`define"
  "\`undef"
  "\`ifdef"
  "\`ifndef"
  "\`elsif"
  "\`include"
  "\`timescale"
  (else_directive)
  (endif_directive)
  (directive)
] @keyword.directive

(define_directive
  name: (_) @constant.macro)

(macro_parameter
  name: (_) @variable.parameter)

(macro_text) @string.special

[
  (undef_directive
    name: (_) @constant.macro)
  (ifdef_directive
    name: (_) @constant.macro)
  (elsif_directive
    name: (_) @constant.macro)
]

(include_directive
  path: (_) @string.special.path)

(time_literal) @number

(macro_identifier) @constant.macro

; Literals
; --------

(number) @number

(real_number) @number.float

(string) @string

(escape_sequence) @string.escape

[
  (level_symbol)
  (edge_symbol)
  (no_change)
  (edge_descriptor)
] @constant

; Declarations
; ------------

(module_declaration
  name: (_) @type.definition)

(udp_declaration
  name: (_) @type.definition)

(config_declaration
  name: (_) @type.definition)

(module_instantiation
  type: (_) @type)

(instance
  name: (_) @variable.member)

(port_declaration
  name: (_) @variable.parameter)

(port_declaration
  declarator: [
    (identifier)
    (escaped_identifier)
  ] @variable.parameter)

(port_declaration
  declarator: (declarator
    name: (_) @variable.parameter))

(port
  name: (_) @variable.parameter)

(named_port_connection
  name: (_) @property)

(named_parameter_assignment
  name: (_) @property)

(parameter_assignment
  name: (_) @constant)

(specparam_assignment
  name: (_) @constant)

(function_declaration
  name: (_) @function)

(task_declaration
  name: (_) @function)

(function_call
  function: [
    (identifier)
    (escaped_identifier)
  ] @function.call)

(function_call
  function: (hierarchical_identifier
    name: (_) @function.call))

(task_enable
  name: [
    (identifier)
    (escaped_identifier)
  ] @function.call)

(task_enable
  name: (hierarchical_identifier
    name: (_) @function.call))

(system_identifier) @function.builtin

[
  (seq_block
    name: (_) @label)
  (par_block
    name: (_) @label)
  (generate_block
    name: (_) @label)
]

(disable_statement
  name: (_) @label)

(attribute_spec
  name: (_) @attribute)

(cell_reference
  library: (_) @module)

; Keywords
; --------

[
  "module"
  "macromodule"
  "endmodule"
  "primitive"
  "endprimitive"
  "table"
  "endtable"
  "config"
  "endconfig"
  "design"
  "instance"
  "cell"
  "liblist"
  "use"
  "specify"
  "endspecify"
  "generate"
  "endgenerate"
  "begin"
  "end"
  "fork"
  "join"
  "initial"
  "always"
  "assign"
  "deassign"
  "force"
  "release"
  "defparam"
  "disable"
  "wait"
  "pulsestyle_onevent"
  "pulsestyle_ondetect"
  "showcancelled"
  "noshowcancelled"
  "edge"
] @keyword

[
  "function"
  "endfunction"
  "task"
  "endtask"
] @keyword.function

[
  "input"
  "output"
  "inout"
  "parameter"
  "localparam"
  "specparam"
  "automatic"
  "signed"
  "vectored"
  "scalared"
] @keyword.modifier

[
  "if"
  "else"
  "case"
  "casez"
  "casex"
  "endcase"
  "default"
  "ifnone"
] @keyword.conditional

[
  "for"
  "while"
  "repeat"
  "forever"
] @keyword.repeat

[
  "posedge"
  "negedge"
  "or"
] @keyword.operator

[
  "wire"
  "tri"
  "tri0"
  "tri1"
  "triand"
  "trior"
  "trireg"
  "wand"
  "wor"
  "uwire"
  "supply0"
  "supply1"
  "reg"
  "integer"
  "real"
  "realtime"
  "time"
  "event"
  "genvar"
] @type.builtin

; Gates
(gate_instantiation
  type: _ @function.builtin)

; Drive and charge strengths
(strength
  [
    "strong0"
    "strong1"
    "pull0"
    "pull1"
    "weak0"
    "weak1"
    "highz0"
    "highz1"
    "supply0"
    "supply1"
    "small"
    "medium"
    "large"
  ] @constant.builtin)

; Operators and punctuation
; -------------------------

[
  "="
  "<="
  "+"
  "-"
  "*"
  "/"
  "%"
  "**"
  "!"
  "~"
  "&"
  "~&"
  "|"
  "~|"
  "^"
  "~^"
  "^~"
  "&&"
  "||"
  "=="
  "!="
  "==="
  "!=="
  "<"
  ">"
  ">="
  "<<"
  ">>"
  "<<<"
  ">>>"
  "?"
  "->"
  "=>"
  "*>"
  "+=>"
  "-=>"
  "+*>"
  "-*>"
  "&&&"
  "+:"
  "-:"
] @operator

(conditional_expression
  ":" @operator)

[
  "#"
  "@"
] @punctuation.special

[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
  "(*"
  "*)"
] @punctuation.bracket

[
  ";"
  ","
  "."
  ":"
] @punctuation.delimiter
`,tags:`(module_declaration
  name: (_) @name) @definition.module

(udp_declaration
  name: (_) @name) @definition.module

(function_declaration
  name: (_) @name) @definition.function

(task_declaration
  name: (_) @name) @definition.function

(define_directive
  name: (_) @name) @definition.macro

(module_instantiation
  type: (_) @name) @reference.class

(function_call
  function: [
    (identifier) @name
    (escaped_identifier) @name
    (hierarchical_identifier
      name: (_) @name)
  ]) @reference.call

(task_enable
  name: [
    (identifier) @name
    (escaped_identifier) @name
    (hierarchical_identifier
      name: (_) @name)
  ]) @reference.call
`,folds:`[
  (module_declaration)
  (udp_declaration)
  (config_declaration)
  (function_declaration)
  (task_declaration)
  (seq_block)
  (par_block)
  (generate_region)
  (generate_block)
  (case_statement)
  (case_generate_construct)
  (specify_block)
  (udp_table)
  (port_list)
  (port_connection_list)
  (parameter_port_list)
] @fold
`}},xml:{wasm:"tree-sitter-xml.wasm",title:"XML",scope:"text.xml",fileTypes:["xml","xsd","dtd","xsl","xslt","svg","plist","rss","atom","xhtml","xib","storyboard","csproj","vcxproj","props","targets","nuspec","resx","wsdl"],injectionRegex:"^(xml|svg|xsd|xslt?|plist)$",queries:{highlights:`; Highlights for XML.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(comment) @comment

; Elements

(tag_name) @tag

(attribute_name) @tag.attribute

(attribute_value) @string

[
  (entity_reference)
  (character_reference)
] @string.escape

(cdata) @string

; Prolog and processing instructions

(xml_declaration
  "xml" @keyword.directive)

(pi_target) @keyword.directive

; Document type declarations

[
  "<!DOCTYPE"
  "<!ELEMENT"
  "<!ATTLIST"
  "<!ENTITY"
  "<!NOTATION"
  "<![CDATA["
  "<!["
  "SYSTEM"
  "PUBLIC"
  "NDATA"
  "NOTATION"
  "INCLUDE"
  "IGNORE"
  "#PCDATA"
  "#REQUIRED"
  "#IMPLIED"
  "#FIXED"
  (empty)
  (any)
] @keyword

(attribute_type) @type.builtin

(doctype
  name: (name) @tag)

(element_declaration
  name: (name) @tag)

[
  (content_choice)
  (content_sequence)
  (mixed_content)
] @tag

(attlist_declaration
  name: (name) @tag)

(attribute_definition
  name: (name) @tag.attribute)

(entity_declaration
  name: (name) @constant)

(notation_declaration
  name: (name) @type)

(notation_type
  (name) @type)

(entity_declaration
  notation: (name) @type)

(nmtoken) @constant

[
  (system_literal)
  (pubid_literal)
  (entity_value)
] @string

(parameter_entity_reference) @string.special

; Punctuation

[
  "<"
  ">"
  "</"
  "/>"
  "<?"
  "?>"
  "["
  "]"
  "]]>"
  "("
  ")"
] @punctuation.bracket

[
  "="
  "|"
  ","
] @punctuation.delimiter

[
  "?"
  "*"
  "+"
] @operator
`,folds:`[
  (element)
  (internal_subset)
  (conditional_section)
  (comment)
  (cdata_section)
] @fold
`}},yaml:{wasm:"tree-sitter-yaml.wasm",title:"YAML",scope:"source.yaml",fileTypes:["yaml","yml","clang-format","clang-tidy","gemrc","CITATION.cff"],injectionRegex:"^(yaml|yml)$",queries:{highlights:`; Highlights for YAML.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

; Scalars
; -------

[
  (string_scalar)
  (double_quote_scalar)
  (single_quote_scalar)
  (block_scalar)
] @string

(escape_sequence) @string.escape

(null_scalar) @constant.builtin

(boolean_scalar) @boolean

[
  (integer_scalar)
  (float_scalar)
] @number

; Keys
; ----

(block_mapping_pair
  key: (flow_node
    [
      (plain_scalar)
      (double_quote_scalar)
      (single_quote_scalar)
    ] @property))

(flow_pair
  key: (flow_node
    [
      (plain_scalar)
      (double_quote_scalar)
      (single_quote_scalar)
    ] @property))

; The merge key.
(block_mapping_pair
  key: (flow_node
    (plain_scalar
      (string_scalar) @keyword
      (#eq? @keyword "<<"))))

; A key that is a typed scalar (\`1: x\`, \`true: y\`) is still a key.
(block_mapping_pair
  key: (flow_node
    (plain_scalar
      [
        (null_scalar)
        (boolean_scalar)
        (integer_scalar)
        (float_scalar)
      ] @property)))

; Properties and aliases
; ----------------------

(tag) @type

(anchor
  "&" @punctuation.special
  (anchor_name) @label)

(alias
  "*" @punctuation.special
  (alias_name) @label)

; Directives
; ----------

[
  "%YAML"
  "%TAG"
] @keyword.directive

(reserved_directive
  "%" @keyword.directive
  (directive_name) @keyword.directive)

(yaml_version) @number

(tag_handle) @type

(tag_prefix) @string.special

(directive_parameter) @string

; Punctuation
; -----------

[
  "---"
  "..."
] @punctuation.special

[
  "-"
  "?"
  ":"
  ","
] @punctuation.delimiter

[
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

(comment) @comment
`,folds:`[
  (block_mapping_pair)
  (block_sequence_item)
  (flow_mapping)
  (flow_sequence)
  (block_scalar)
  (double_quote_scalar)
  (single_quote_scalar)
] @fold
`}},zig:{wasm:"tree-sitter-zig.wasm",title:"Zig",scope:"source.zig",fileTypes:["zig"],injectionRegex:"^zig$",queries:{highlights:`; Highlights for Zig.
;
; When several patterns match a node, the last one wins, so general patterns
; come first and more specific ones after them.

(identifier) @variable

; Types by convention
; -------------------

((identifier) @type
  (#match? @type "^[A-Z][a-zA-Z0-9_]*$")
  (#not-match? @type "^[A-Z][A-Z0-9_]+$"))

((identifier) @constant
  (#match? @constant "^[A-Z][A-Z0-9_]+$"))

; Comments
; --------

(doc_comment) @comment.documentation
(container_doc_comment) @comment.documentation
(comment) @comment

; Literals
; --------

(string) @string
(multiline_string) @string
(escape_sequence) @string.escape
(character) @character
(integer) @number
(float) @number.float

((identifier) @constant.builtin
  (#any-of? @constant.builtin "null" "undefined"))

((identifier) @boolean
  (#any-of? @boolean "true" "false"))

(unreachable) @constant.builtin

; Builtins
; --------

(builtin_identifier) @function.builtin

((identifier) @type.builtin
  (#match? @type.builtin
    "^(i|u)[0-9]+$|^(isize|usize|c_char|c_short|c_ushort|c_int|c_uint|c_long|c_ulong|c_longlong|c_ulonglong|c_longdouble|f16|f32|f64|f80|f128|bool|anyopaque|void|noreturn|type|anyerror|comptime_int|comptime_float)$"))

(anyframe) @type.builtin
(anytype) @type.builtin

; Declarations
; ------------

(function_declaration
  name: (identifier) @function)

(test_declaration
  name: (identifier) @function)

(parameter
  name: (identifier) @variable.parameter)

(container_field
  name: (identifier) @property)

; Enum members and other bare fields: \`a,\` / \`a = 1,\` in an enum or union.
(enum_declaration
  (container_field
    type: (identifier) @constant))

(variable_declaration
  name: (identifier) @type
  value: [
    (struct_declaration)
    (enum_declaration)
    (union_declaration)
    (opaque_declaration)
    (error_set_type)
  ])

(variable_declaration
  name: (identifier) @function
  value: (function_type))

; Fields, enum literals and errors
; --------------------------------

(field_expression
  member: (identifier) @property)

(field_initializer
  name: (identifier) @property)

(enum_literal
  name: (identifier) @constant)

(error_value
  name: (identifier) @constant)

(error_set_type
  (identifier) @constant)

; Calls
; -----

(call_expression
  function: (identifier) @function.call)

(call_expression
  function: (field_expression
    member: (identifier) @function.method.call))

; Labels and captures
; -------------------

; Block labels on blocks, loops and switches, and break/continue targets.
(_
  label: (identifier) @label)

(payload
  (identifier) @variable)

(pointer_capture
  (identifier) @variable)

; Keywords
; --------

[
  "asm"
  "test"
  "usingnamespace"
] @keyword

[
  "const"
  "var"
] @keyword

[
  "struct"
  "enum"
  "union"
  "opaque"
  "error"
] @keyword.type

(tagged) @keyword.type

[
  "fn"
] @keyword.function

[
  "and"
  "or"
  "orelse"
] @keyword.operator

[
  "return"
] @keyword.return

[
  "if"
  "else"
  "switch"
] @keyword.conditional

(else) @keyword.conditional

[
  "for"
  "while"
  "break"
  "continue"
] @keyword.repeat

[
  "try"
  "catch"
  "errdefer"
] @keyword.exception

[
  "defer"
  "suspend"
  "nosuspend"
  "resume"
] @keyword.coroutine

[
  "pub"
  "export"
  "extern"
  "inline"
  "noinline"
  "threadlocal"
  "comptime"
  "noalias"
  "volatile"
  "allowzero"
  "align"
  "addrspace"
  "linksection"
  "callconv"
  "bitpack"
  "packed"
  "anyframe"
] @keyword.modifier

(container_layout) @keyword.modifier

; Operators
; ---------

[
  "!" "!=" "%" "%=" "&" "&=" "*" "*%" "*%=" "*=" "*|" "*|=" "+" "+%" "+%="
  "++" "+=" "+|" "+|=" "-" "-%" "-%=" "-=" "->" "-|" "-|=" "/" "/=" "<"
  "<<" "<<=" "<<|" "<<|=" "<=" "=" "==" "=>" ">" ">=" ">>" ">>=" "?" "^"
  "^=" "|=" "||" "~" ".." "..." ".*"
] @operator

(variadic_parameter) @operator

; Punctuation
; -----------

[
  "(" ")" "[" "]" "{" "}" "[*"
] @punctuation.bracket

[
  ";" "," "." ":"
] @punctuation.delimiter

(payload
  "|" @punctuation.bracket)

"|" @operator

(pointer_type
  "c" @keyword.modifier)
`,injections:`((comment) @injection.content
  (#set! injection.language "comment"))

((doc_comment) @injection.content
  (#set! injection.language "comment"))

((container_doc_comment) @injection.content
  (#set! injection.language "comment"))

(asm_expression
  template: [
    (string)
    (multiline_string)
  ] @injection.content
  (#set! injection.language "asm"))
`,locals:`; Scopes
; ------

[
  (source_file)
  (block)
  (function_declaration)
  (test_declaration)
  (comptime_declaration)
  (struct_declaration)
  (enum_declaration)
  (union_declaration)
  (opaque_declaration)
  (if_statement)
  (if_expression)
  (for_statement)
  (for_expression)
  (while_statement)
  (while_expression)
  (switch_case)
] @local.scope

; Definitions
; -----------

(variable_declaration
  name: (identifier) @local.definition.var)

(function_declaration
  name: (identifier) @local.definition.function)

(parameter
  name: (identifier) @local.definition.parameter)

(payload
  (identifier) @local.definition.var)

(pointer_capture
  (identifier) @local.definition.var)

(container_field
  name: (identifier) @local.definition.field)

; References
; ----------

(identifier) @local.reference
`,tags:`(function_declaration
  name: (identifier) @name) @definition.function

(test_declaration
  name: (_) @name) @definition.test

(variable_declaration
  name: (identifier) @name
  value: [
    (struct_declaration)
    (union_declaration)
    (opaque_declaration)
  ]) @definition.class

(variable_declaration
  name: (identifier) @name
  value: (enum_declaration)) @definition.enum

(variable_declaration
  name: (identifier) @name
  value: (error_set_type)) @definition.type

(container_field
  name: (identifier) @name) @definition.field

(call_expression
  function: [
    (identifier) @name
    (field_expression
      member: (identifier) @name)
  ]) @reference.call
`,folds:`[
  (block)
  (struct_declaration)
  (enum_declaration)
  (union_declaration)
  (opaque_declaration)
  (error_set_type)
  (switch_expression)
  (initializer_list)
  (parameters)
  (arguments)
  (asm_expression)
  (multiline_string)
] @fold
`}}};var YA="AGFzbQEAAAAAEAhkeWxpbmsuMAEFjHsEHgABxwEZYAF/AX9gAn9/AX9gAX8AYAN/f38AYAN/f38Bf2ACf38AYAR/f39/AX9gBH9/f38AYAV/f39/fwBgAABgAAF/YAV/f39/fwF/YAd/f39/f39/AGAGf3x/f39/AX9gEH9/f39/f39/f39/f39/f38AYAZ/f39/f38AYAZ/f39/f38Bf2ACfn8Bf2AIf39/f39/f38Bf2AGfn9/f39/AX9gB39/f39/f38Bf2ACfH8BfGAEf39/fwF+YAR/fn9/AX9gA39+fwF+AtsDERZ3YXNpX3NuYXBzaG90X3ByZXZpZXcxCGZkX3dyaXRlAAYDZW52FmVtc2NyaXB0ZW5fcmVzaXplX2hlYXAAABZ3YXNpX3NuYXBzaG90X3ByZXZpZXcxB2ZkX3NlZWsAFwNlbnYJX2Fib3J0X2pzAAkWd2FzaV9zbmFwc2hvdF9wcmV2aWV3MQhmZF9jbG9zZQAAA2VudiN0cmVlX3NpdHRlcl9xdWVyeV9wcm9ncmVzc19jYWxsYmFjawAAA2Vudh10cmVlX3NpdHRlcl9wcm9ncmVzc19jYWxsYmFjawABA2Vudhp0cmVlX3NpdHRlcl9wYXJzZV9jYWxsYmFjawAIA2Vudhh0cmVlX3NpdHRlcl9sb2dfY2FsbGJhY2sABQNlbnYPX19zdGFja19wb2ludGVyA38BA2Vudg1fX21lbW9yeV9iYXNlA38AA2VudgxfX3RhYmxlX2Jhc2UDfwAHR09ULm1lbQtfX3N0YWNrX2xvdwN/AQdHT1QubWVtDF9fc3RhY2tfaGlnaAN/AQdHT1QubWVtC19faGVhcF9iYXNlA38BA2VudgZtZW1vcnkCAYAEgIACA2VudhlfX2luZGlyZWN0X2Z1bmN0aW9uX3RhYmxlAXAAHgOcApoCBQUGAAIDCAUFBAUABQgCAw8DBAADBhADAAARBAQDAgICAQQABQQBAQEHBQECAAQABQYDCAQCAQMHAAAFAAkBAwQBAAICBxIDBQQIDAgHAwMAEwAFBQEBBgcAFBUEAAAEBQQEBAQAFgAFBQQLBAMHAQUCAQEDAwcKAQEBAQQEBAQAAAAACwEBAgMBAQQEBAIAAAAAAQADBAQAAAQAAAoAAgAAAAAFAAQFDQQBBAIYAA4ADgAAAAAAAQAAAAwCAgAAAAICAgICAgICAAICAQkCAgUFBQAAAAICBQEBAAIAAAAAAAICAAAAAAAABQABAAAAAAAFAgICAgUCAgICBQICAQEAAgAGCwMFCQoAAgAEAAEBAQEABQMBAAkJBj4JfwFBAAt/AUG48wALfwFBsPMAC38BQbzzAAt/AUG08wALfwFB6PQAC38BQYD1AAt/AUGE+wALfwFBiPsACweoIZoBEV9fd2FzbV9jYWxsX2N0b3JzAKICBm1hbGxvYwAiBmNhbGxvYwAqB3JlYWxsb2MAXgRmcmVlADUNdHNfcmFuZ2VfZWRpdABRBm1lbWNtcAASGHRzX2xhbmd1YWdlX3N5bWJvbF9jb3VudACgAhd0c19sYW5ndWFnZV9zdGF0ZV9jb3VudACcAhd0c19sYW5ndWFnZV9hYmlfdmVyc2lvbgCXAhB0c19sYW5ndWFnZV9uYW1lAJMCF3RzX2xhbmd1YWdlX2ZpZWxkX2NvdW50AIoCFnRzX2xhbmd1YWdlX25leHRfc3RhdGUAKxd0c19sYW5ndWFnZV9zeW1ib2xfbmFtZQD1ARt0c19sYW5ndWFnZV9zeW1ib2xfZm9yX25hbWUAHgdzdHJuY21wABsGc3RybGVuADYXdHNfbGFuZ3VhZ2Vfc3ltYm9sX3R5cGUARx10c19sYW5ndWFnZV9maWVsZF9uYW1lX2Zvcl9pZADVARl0c19sb29rYWhlYWRfaXRlcmF0b3JfbmV3AMABHHRzX2xvb2thaGVhZF9pdGVyYXRvcl9kZWxldGUAtQEhdHNfbG9va2FoZWFkX2l0ZXJhdG9yX3Jlc2V0X3N0YXRlALMBG3RzX2xvb2thaGVhZF9pdGVyYXRvcl9yZXNldACyARp0c19sb29rYWhlYWRfaXRlcmF0b3JfbmV4dACuASR0c19sb29rYWhlYWRfaXRlcmF0b3JfY3VycmVudF9zeW1ib2wAqQENdHNfcG9pbnRfZWRpdACRARB0c19wYXJzZXJfZGVsZXRlAJABD3RzX3BhcnNlcl9yZXNldAAoFnRzX3BhcnNlcl9zZXRfbGFuZ3VhZ2UAjwEddHNfcGFyc2VyX3NldF9pbmNsdWRlZF9yYW5nZXMAPQx0c19xdWVyeV9uZXcAjQEPdHNfcXVlcnlfZGVsZXRlAE0IaXN3c3BhY2UAZghpc3dhbG51bQAUDXRzX3F1ZXJ5X2NvcHkAjAEWdHNfcXVlcnlfcGF0dGVybl9jb3VudACLARZ0c19xdWVyeV9jYXB0dXJlX2NvdW50AIoBFXRzX3F1ZXJ5X3N0cmluZ19jb3VudACJARx0c19xdWVyeV9jYXB0dXJlX25hbWVfZm9yX2lkAIgBInRzX3F1ZXJ5X2NhcHR1cmVfcXVhbnRpZmllcl9mb3JfaWQAhwEcdHNfcXVlcnlfc3RyaW5nX3ZhbHVlX2Zvcl9pZACGAR90c19xdWVyeV9wcmVkaWNhdGVzX2Zvcl9wYXR0ZXJuAIUBH3RzX3F1ZXJ5X3N0YXJ0X2J5dGVfZm9yX3BhdHRlcm4AhAEddHNfcXVlcnlfZW5kX2J5dGVfZm9yX3BhdHRlcm4AgwEadHNfcXVlcnlfaXNfcGF0dGVybl9yb290ZWQAggEddHNfcXVlcnlfaXNfcGF0dGVybl9ub25fbG9jYWwAgQEmdHNfcXVlcnlfaXNfcGF0dGVybl9ndWFyYW50ZWVkX2F0X3N0ZXAAnwIYdHNfcXVlcnlfZGlzYWJsZV9jYXB0dXJlAJ4CGHRzX3F1ZXJ5X2Rpc2FibGVfcGF0dGVybgCdAgx0c190cmVlX2NvcHkAlQIOdHNfdHJlZV9kZWxldGUAlAIHdHNfaW5pdACSAhJ0c19wYXJzZXJfbmV3X3dhc20AkQIcdHNfcGFyc2VyX2VuYWJsZV9sb2dnZXJfd2FzbQCQAhR0c19wYXJzZXJfcGFyc2Vfd2FzbQCOAh50c19wYXJzZXJfaW5jbHVkZWRfcmFuZ2VzX3dhc20AiwIedHNfbGFuZ3VhZ2VfdHlwZV9pc19uYW1lZF93YXNtAIkCIHRzX2xhbmd1YWdlX3R5cGVfaXNfdmlzaWJsZV93YXNtAIgCGXRzX2xhbmd1YWdlX21ldGFkYXRhX3dhc20AhwIbdHNfbGFuZ3VhZ2Vfc3VwZXJ0eXBlc193YXNtAIYCGXRzX2xhbmd1YWdlX3N1YnR5cGVzX3dhc20AhQIWdHNfdHJlZV9yb290X25vZGVfd2FzbQCEAiJ0c190cmVlX3Jvb3Rfbm9kZV93aXRoX29mZnNldF93YXNtAIMCEXRzX3RyZWVfZWRpdF93YXNtAIICHHRzX3RyZWVfaW5jbHVkZWRfcmFuZ2VzX3dhc20AgQIfdHNfdHJlZV9nZXRfY2hhbmdlZF9yYW5nZXNfd2FzbQCAAhd0c190cmVlX2N1cnNvcl9uZXdfd2FzbQD/ARh0c190cmVlX2N1cnNvcl9jb3B5X3dhc20A/gEadHNfdHJlZV9jdXJzb3JfZGVsZXRlX3dhc20A/QEZdHNfdHJlZV9jdXJzb3JfcmVzZXRfd2FzbQD8ARx0c190cmVlX2N1cnNvcl9yZXNldF90b193YXNtAPsBJHRzX3RyZWVfY3Vyc29yX2dvdG9fZmlyc3RfY2hpbGRfd2FzbQD6ASN0c190cmVlX2N1cnNvcl9nb3RvX2xhc3RfY2hpbGRfd2FzbQD5AS50c190cmVlX2N1cnNvcl9nb3RvX2ZpcnN0X2NoaWxkX2Zvcl9pbmRleF93YXNtAPgBMXRzX3RyZWVfY3Vyc29yX2dvdG9fZmlyc3RfY2hpbGRfZm9yX3Bvc2l0aW9uX3dhc20A9wEldHNfdHJlZV9jdXJzb3JfZ290b19uZXh0X3NpYmxpbmdfd2FzbQD2ASl0c190cmVlX2N1cnNvcl9nb3RvX3ByZXZpb3VzX3NpYmxpbmdfd2FzbQD0ASN0c190cmVlX2N1cnNvcl9nb3RvX2Rlc2NlbmRhbnRfd2FzbQDzAR90c190cmVlX2N1cnNvcl9nb3RvX3BhcmVudF93YXNtAPIBKHRzX3RyZWVfY3Vyc29yX2N1cnJlbnRfbm9kZV90eXBlX2lkX3dhc20A8QEpdHNfdHJlZV9jdXJzb3JfY3VycmVudF9ub2RlX3N0YXRlX2lkX3dhc20A8AEpdHNfdHJlZV9jdXJzb3JfY3VycmVudF9ub2RlX2lzX25hbWVkX3dhc20A7wErdHNfdHJlZV9jdXJzb3JfY3VycmVudF9ub2RlX2lzX21pc3Npbmdfd2FzbQDuASN0c190cmVlX2N1cnNvcl9jdXJyZW50X25vZGVfaWRfd2FzbQDtASJ0c190cmVlX2N1cnNvcl9zdGFydF9wb3NpdGlvbl93YXNtAOwBIHRzX3RyZWVfY3Vyc29yX2VuZF9wb3NpdGlvbl93YXNtAOsBH3RzX3RyZWVfY3Vyc29yX3N0YXJ0X2luZGV4X3dhc20A6gEddHNfdHJlZV9jdXJzb3JfZW5kX2luZGV4X3dhc20A6QEkdHNfdHJlZV9jdXJzb3JfY3VycmVudF9maWVsZF9pZF93YXNtAOgBIXRzX3RyZWVfY3Vyc29yX2N1cnJlbnRfZGVwdGhfd2FzbQDnASx0c190cmVlX2N1cnNvcl9jdXJyZW50X2Rlc2NlbmRhbnRfaW5kZXhfd2FzbQDmASB0c190cmVlX2N1cnNvcl9jdXJyZW50X25vZGVfd2FzbQDlARN0c19ub2RlX3N5bWJvbF93YXNtAOQBIXRzX25vZGVfZmllbGRfbmFtZV9mb3JfY2hpbGRfd2FzbQDjASd0c19ub2RlX2ZpZWxkX25hbWVfZm9yX25hbWVkX2NoaWxkX3dhc20A4gEhdHNfbm9kZV9jaGlsZHJlbl9ieV9maWVsZF9pZF93YXNtAOEBIXRzX25vZGVfZmlyc3RfY2hpbGRfZm9yX2J5dGVfd2FzbQDgASd0c19ub2RlX2ZpcnN0X25hbWVkX2NoaWxkX2Zvcl9ieXRlX3dhc20A3wEbdHNfbm9kZV9ncmFtbWFyX3N5bWJvbF93YXNtAN4BGHRzX25vZGVfY2hpbGRfY291bnRfd2FzbQDdAR50c19ub2RlX25hbWVkX2NoaWxkX2NvdW50X3dhc20A3AESdHNfbm9kZV9jaGlsZF93YXNtANsBGHRzX25vZGVfbmFtZWRfY2hpbGRfd2FzbQDaAR50c19ub2RlX2NoaWxkX2J5X2ZpZWxkX2lkX3dhc20A2QEZdHNfbm9kZV9uZXh0X3NpYmxpbmdfd2FzbQDYARl0c19ub2RlX3ByZXZfc2libGluZ193YXNtANcBH3RzX25vZGVfbmV4dF9uYW1lZF9zaWJsaW5nX3dhc20A1AEfdHNfbm9kZV9wcmV2X25hbWVkX3NpYmxpbmdfd2FzbQDTAR10c19ub2RlX2Rlc2NlbmRhbnRfY291bnRfd2FzbQDSARN0c19ub2RlX3BhcmVudF93YXNtANEBInRzX25vZGVfY2hpbGRfd2l0aF9kZXNjZW5kYW50X3dhc20A0AEhdHNfbm9kZV9kZXNjZW5kYW50X2Zvcl9pbmRleF93YXNtAM8BJ3RzX25vZGVfbmFtZWRfZGVzY2VuZGFudF9mb3JfaW5kZXhfd2FzbQDOASR0c19ub2RlX2Rlc2NlbmRhbnRfZm9yX3Bvc2l0aW9uX3dhc20AzQEqdHNfbm9kZV9uYW1lZF9kZXNjZW5kYW50X2Zvcl9wb3NpdGlvbl93YXNtAMwBGHRzX25vZGVfc3RhcnRfcG9pbnRfd2FzbQDLARZ0c19ub2RlX2VuZF9wb2ludF93YXNtAMoBGHRzX25vZGVfc3RhcnRfaW5kZXhfd2FzbQDJARZ0c19ub2RlX2VuZF9pbmRleF93YXNtAMgBFnRzX25vZGVfdG9fc3RyaW5nX3dhc20AxwEVdHNfbm9kZV9jaGlsZHJlbl93YXNtAMYBG3RzX25vZGVfbmFtZWRfY2hpbGRyZW5fd2FzbQDFASB0c19ub2RlX2Rlc2NlbmRhbnRzX29mX3R5cGVfd2FzbQDEARV0c19ub2RlX2lzX25hbWVkX3dhc20AwwEYdHNfbm9kZV9oYXNfY2hhbmdlc193YXNtAMIBFnRzX25vZGVfaGFzX2Vycm9yX3dhc20AwQEVdHNfbm9kZV9pc19lcnJvcl93YXNtAL8BF3RzX25vZGVfaXNfbWlzc2luZ193YXNtAL4BFXRzX25vZGVfaXNfZXh0cmFfd2FzbQC9ARh0c19ub2RlX3BhcnNlX3N0YXRlX3dhc20AvAEddHNfbm9kZV9uZXh0X3BhcnNlX3N0YXRlX3dhc20AuwEVdHNfcXVlcnlfbWF0Y2hlc193YXNtALoBFnRzX3F1ZXJ5X2NhcHR1cmVzX3dhc20AuAEGbWVtc2V0ADcGbWVtY3B5ACQHbWVtbW92ZQCgAQhpc3dhbHBoYQBnCGlzd2JsYW5rAKQBCGlzd2RpZ2l0AKoBCGlzd2xvd2VyAKUBCGlzd3B1bmN0AKIBCGlzd3VwcGVyAKEBCWlzd3hkaWdpdACdAQZtZW1jaHIAZQZzdHJjbXAAnAEHc3RybmNhdACjAQdzdHJuY3B5AJ8BCHRvd2xvd2VyAKwBCHRvd3VwcGVyAKsBCHNldFRocmV3AK0BGV9lbXNjcmlwdGVuX3N0YWNrX3Jlc3RvcmUAqAEXX2Vtc2NyaXB0ZW5fc3RhY2tfYWxsb2MApwEcZW1zY3JpcHRlbl9zdGFja19nZXRfY3VycmVudACmARhfX3dhc21fYXBwbHlfZGF0YV9yZWxvY3MAoQIIAtYBCT8BACMCCx6WAZUBlAGeAZsBmQGYAZcBM44BmwKZApoCmAIllgKaAZMBkgE1jwKNAowCuQG3AbQBtgGxAbABrwEMAQEK1t4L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KAIERgRAIAAoAgAgBSgCAGogASACEBtFDQELIANBAWoiAyAERw0BDAILCyADQQBODQELIAAoAgAhAyAAKAIEIQYgAkEBaiIFBEAgBSAGaiIEIAAoAggiB00EfyAGBUEIIAdBAXQiByAEIAQgB0kbIgQgBEEITRshBAJ/IAMEQCADIAQjBygCABEBAAwBCyAEIwgoAgARAAALIQMgACAENgIIIAAoAgQLIQQgACADNgIAIAUEQCADIARqQQAgBfwLAAsgACAAKAIEIAVqNgIEIAAoAgAhAwsgAgRAIAMgBmogASAC/AoAAAsgACgCACAAKAIEakEBa0EAOgAAIAAoAgwhAyAAIAAoAhAiBEEBaiIBIAAoAhQiBUsEf0EIIAVBAXQiBCABIAEgBEkbIgEgAUEITRsiBEEDdCEBAn8gAwRAIAMgASMHKAIAEQEADAELIAEjCCgCABEAAAshAyAAIAQ2AhQgACgCECIEQQFqBSABCzYCECAAIAM2AgwgAyAEQQN0aiIBIAI2AgQgASAGNgIAIAAvARBBAWshAwsgA0H//wNxC7QKAQh/QQEhAiABKAIMQSJGBEAgASgCACEIIAEQDBogASgCACEEIABBADYCiAECfwNAAkAgASgCDCECAn8CQAJAIANBAXEEQCAAKAKIASEEIAAoAoQBIQMCQAJAAkACQAJAIAJB7gBrDgcABAQEAQQCAwsgACAEQQFqIgIgACgCjAEiBUsEf0EIIAVBAXQiBCACIAIgBEkbIgIgAkEITRshAgJ/IAMEQCADIAIjBygCABEBAAwBCyACIwgoAgARAAALIQMgACACNgKMASAAKAKIASIEQQFqBSACCzYCiAEgACADNgKEASADIARqQQo6AAAMBgsgACAEQQFqIgIgACgCjAEiBUsEf0EIIAVBAXQiBCACIAIgBEkbIgIgAkEITRshAgJ/IAMEQCADIAIjBygCABEBAAwBCyACIwgoAgARAAALIQMgACACNgKMASAAKAKIASIEQQFqBSACCzYCiAEgACADNgKEASADIARqQQ06AAAMBQsgACAEQQFqIgIgACgCjAEiBUsEf0EIIAVBAXQiBCACIAIgBEkbIgIgAkEITRshAgJ/IAMEQCADIAIjBygCABEBAAwBCyACIwgoAgARAAALIQMgACACNgKMASAAKAKIASIEQQFqBSACCzYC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IAYoAjBFDQFBAQshAyABIAEpAlQ3AxAgASABKQJMNwMIIAEgASkCRDcDACACIQQLIAFBGGogAUFAayABQd8AahAlDQALIARFBEBBACEDDAELIAAgBUEBaiICIAAoAgwiBksEf0EIIAZBAXQiBSACIAIgBUkbIgIgAkEITRsiBUEcbCECAn8gBwRAIAcgAiMHKAIAEQEADAELIAIjCCgCABEAAAshByAAIAU2AgwgACgCCCIFQQFqBSACCzYCCCAAIAc2AgQgByAFQRxsaiIAIAQ2AgAgACABKQMANwIEIAAgASkDCDcCDCAAIAEpAxA3AhQLIAFB4ABqJAAgAwuLAQEGfyABKAIUIQIgASgCDCEDIAEoAhAhBCABKAIAIQUgASgCBCEGIAEoAgghB0HgASMIKAIAEQAAIgFBADYCGCABQgA3AhAgASAHNgIMIAEgBjYCCCABIAU2AgQgASAENgIAIABBADsBEiAAIAM7ARAgAEKBgICAgAE3AgggACABNgIEIAAgAjYCAAuHBAIGfwF+IAFBADYCBAJAIAAoAgQiAkUNAANAAn8gACgCACACQQN0aiIEQQhrKAIAIgZBAXEEQCAGQQN2QQFxDAELIAYvASxBAnZBAXELBEAgBEEEaygCACEFIAAgAkEBazYCBCABKAIAIQIgASABKAIEIgRBAWoiAyABKAIIIgdLBH9BCCAHQQF0IgQgAyADIARJGyIDIANBCE0bIgRBA3QhAwJ/IAIEQCACIAMjBygCABEBAAwBCyADIwgoAgARAAALIQIgASAENgIIIAEoAgQiBEEBagUgAws2AgQgASACNgIAIAIgBEEDdGoiAiAFNgIEIAIgBjYCACAAKAIEIgINAQsLIAEoAgQiAEECSQ0AQQAhAiAAQQF2IgNBAUcEQCADQf7///8HcSEGQQAhAwNAIAEoAgAiBCACQQN0IgVqIgcpAgAhCCAHIAQgASgCBCACQX9zakEDdCIHaikCADcCACABKAIAIAdqIAg3AgAgASgCACIEIAVqIgUpAgghCCAFIAQgASgCBCACQf7///8Bc2pBA3QiBWopAgA3AgggASgCACAFaiAINwIAIAJBAmohAiADQQJqIgMgBkcNAAsLIABBAnFFDQAgASgCACIAIAJBA3RqIgMpAgAhCCADIAAgASgCBCACQX9zakEDdCICaikCADcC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IAgvARAiBEcEQCADIARJDQEMAgsgBygCCCAIKAIITw0BCyAGIQULIAEgBUcEQCALIAAoAgAiBiABQRhsaiIBQRBqKQIANwMYIAsgASkCCDcDECALIAEpAgA3AwggASAGIAVBGGwiA2oiBikCADcCACABIAYpAgg3AgggASAGKQIQNwIQIAAoAgAgA2oiASALKQMINwIAIAEgCykDGDcCECABIAspAxA3AgggBSEBDAELCwv9BAIEfwJ+AkACQCABLQATQcAAcQ0AIAAgAUF/EGsiAEUNASACLwEGIgZB//8DRg0AIAAoAgAhASAAIAAoAgQiBUEBaiIEIAAoAggiB0sEf0EIIAdBAXQiBSAEIAQgBUkbIgQgBEEITRsiBUEcbCEEAn8gAQRAIAEgBCMHKAIAEQEADAELIAQjCCgCABEAAAshASAAIAU2AgggACgCBCIFQQFqBSAECzYCBCAAIAE2AgAgAykCCCEIIAMpAhAhCSABIAVBHGxqIgEgAykCADcCACABIAY2AhggASAJNwIQIAEgCDcCCCACLwEIIgZB//8DRg0AIAAoAgAhASAAIAAoAgQiBUEBaiIEIAAoAggiB0sEf0EIIAdBAXQiBSAEIAQgBUkbIgQgBEEITRsiBUEcbCEEAn8gAQRAIAEgBCMHKAIAEQEADAELIAQjCCgCABEAAAshASAAIAU2AgggACgCBCIFQQFqBSAECzYCBCAAIAE2AgAgAykCCCEIIAMpAhAhCSABIAVBHGxqIgEgAykCADcCACABIAY2AhggASAJNwIQIAEgCDcCCCACLwEKIgVB//8DRg0AIAAoAgAhASAAIAAoAgQiBEEBaiICIAAoAggiBksEf0EIIAZBAXQiBCACIAIgBEkbIgIgAkEITRsiBEEcbCECAn8gAQRAIAEgAiMHKAIAEQEADAELIAIjCCgCABEAAAshASAAIAQ2AgggACgCBCIEQQFqBSACCzYCBCAAIAE2AgAgAykCCCEIIAMpAhAhCSABIARBHGxqIgAgAykCADcCACAAIAU2AhggACAJNwIQIAAgCDcCCAsPCyABIAEoARJBgIABcjYBEgu3BAEKfyMAQSBrIgYkACAAKAIYIQMgBiABKAIAIgIpAhA3AxggBiACKQIINwMQIAYgAikCADcDCCACIANrIglBGG0hCiAGQX82AgwCfyACKAIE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QCAVIAhBA3RqIgotAAAOAgEAAgsgBigCnAEiAigCTCAKLwECIgFBAXRqIg1BAmohB0EAIQACQCACKAJQIgIvAQAiCUEBa0H//wNxIAFPDQADQAJAIABBAmohGCACIABBAXRqLwECIQAgCUH//wNxIAFGDQAgASACIAAgGGoiAEEBdGovAQAiCUEBa0H//wNxSw0BDAILCyACIBhBAXRqIg0gDSAAQQF0aiIHTw0CCyALRQ0BA0AgDS8BACECQQAhACALIgFBAk8EQANAIAAgAUEBdiIJIABqIgAgDiAAQRxsai8BACACSxshACABIAlrIgFBAUsNAAsLAkAgDiAAQRxsaiIALwEAIAJHDQAgACgCECEBIAAoAhQiAgRAIBIgASACQQZsakEGay8BAEYNAQsgACACQQFqIgkgACgCGCIYSwR/QQggGEEBdCICIAkgAiAJSxsiAiACQQhNGyIJQQZsIQICfyABBEAgASACIwcoAgARAQAMAQsgAiMIKAIAEQAACyEBIAAgCTYCGCAAKAIUIgJBAWoFIAkLNgIUIAAgATYCECAKLQABIQkgCi8BBiEYIAEgAkEGbGoiAEEAOgAFIAAgGDsBAiAAIBI7AQAgACAJQYABcjoABAsgDUECaiINIAdJDQALDAELIAotAAQNACAdIAovAQJBggRsaiIALwEAIgEEQCABQf8BSw0BIBIgACABQQF0ai8BAEYNAQsgACABQQFqIgE7AQAgACABQf//A3FBAXRqIBI7AQALIAhBAWoiCCAMRw0AC0EAIQkgDyEHDAILQQAhCUEAIQxBACEQIAhB//8DcSIARQ0BAkAgACASRg0AIB0gAEGCBGxqIgAvAQAiAQRAIAFB/wFLDQEgEiAAIAFBAXRqLwEARg0BCyAAIAFBAWoiATsBACAAIAFB//8DcUEBdGogEjsBAAsgBigCnAEiASgCAEEOTwRAIAghECASIAEoAoQBIBJBAXRqLwEARw0CCyABKAJMIBFB//8DcSICQQF0aiINQQJqIQ9BACEAAkAgASgCUCIBLwEAIglBAWtB//8DcSACTw0AA0ACQCAAQQJqIQogASAAQQF0ai8BAiEAIAlB//8DcSACRg0AIAIgASAAIApqIgBBAXRqLwEAIglBAWtB//8DcUsNAQwCCwtBACEJIAghECABIApBAXRqIg0gDSAAQQF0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IAIoAmggAkcNACACIAIoAqgBIgNBAWs2AqgBIANBAUcNACACIwkoAgARAgALQQAhAiAAQQA2AqAJAkAgAQRAIAEoAgBBEGtBfUkNASABKAJcRQ0BCyAAIAE2AqAJQQEhAgsgAguxCAEJfyMAQSBrIgMkACAABEAgABAoAkAgACgCoAkiAUUNACABKAJcDQAgASgCaCABRw0AIAEgASgCqAEiAkEBazYCqAEgAkEBRw0AIAEjCSgCABECAAsgAEEANgKgCSAAKAKECSEBIwBBEGsiBiQAIAEoAgwiAgRAIAIjCSgCABECACABQQA2AhQgAUIANwIMCyABKAIYIgIEQCACIwkoAgARAgAgAUEANgIgIAFCADcCGAsgASgCMCABQSRqIgggASgCNBAaIAEoAgQiAgRAA0AgASgCACAFQQV0aiIEKAIABEAgASgCNCEHIAQoAgwEQCAGIAQpAgw3AwggByAGQQhqEAoLIAQoAhQEQCAGIAQpAhQ3AwAgByAGEAoLIAQoAgQiAgRAIAIoAgAiCQRAIAkjCSgCABECACAEKAIEIQILIAJBADYCCCACQgA3AgAgAiMJKAIAEQIACyAEKAIAIAggBxAaIAEoAgQhAgsgBUEBaiIFIAJJDQALC0EAIQIgAUEANgIEIAEoAiQiBQRAAkAgASgCKARAA0AgASgCJCACQQJ0aigCACMJKAIAEQIAIAJBAWoiAiABKAIoSQ0ACyAIKAIAIgVFDQELIAUjCSgCABECAAsgAUEANgIsIAFCADcCJAsgASgCACICBEAgAiMJKAIAEQIACyABQQA2AgggAUIANwIAIAEjCSgCABECACAGQRBqJAAgACgCqAkiAQRAIAEjCSgCABECACAAQQA2ArAJIABCADcCqAkLIAAoAqAKIgEEQCABIwkoAgARAgAgAEEANgKoCiAAQgA3AqAKCyAAKAKYCgRAIAMgAEGYCmopAgA3AxggAEGICWogA0EYahAKIABCADcCmAoLIAAoAkQjCSgCABECACAAQeAJaiEBIAAoAuAJBEAgAyABKQIANwMQIABBiAlqIANBEGoQCgsgACgC6AkEQCADIABB6AlqKQIANwMIIABBiAlqIANBCGoQCgsgAUIANwIAQQAhAiABQQA2AhAgAUIANwIIIAAoAogJIgEEQAJAIAAoAowJBEADQCAAKAKICSAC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gyACfCECC0IAIAIgAkL/////////B1YiARshAiABrSAEfAwBCwJAIAIgA4RQDQAgBEL//wFSDQAgAkIEhiADQjyIhEKAgICAgICABIQhAkL/DwwBCyAIQf6HAUsEQEIAIQJC/w8MAQtBgPgAQYH4ACAEUCIJGyIKIAhrIgFB8ABKBEBCACECQgAMAQsgAiACQoCAgICAgMAAhCAJGyECQQAhCSAIIApHBEAgAyEEIAIhBQJAQYABIAFrIghBwABxBEAgAyAIQUBqrYYhBUIAIQQMAQsgCEUNACAFIAitIgeGIARBwAAgCGutiIQhBSAEIAeGIQQLIAAgBDcDECAAIAU3AxggACkDECAAKQMYhEIAUiEJCwJAIAFBwABxBEAgAiABQUBqrYghA0IAIQIMAQsgAUUNACACQcAAIAFrrYYgAyABrSIEiIQhAyACIASIIQILIAAgAzcDACAAIAI3AwggACkDCEIEhiAAKQMAIgNCPIiEIQICQCAJrSADQv//////////D4OEIgNCgYCAgICAgIAIWgRAIAJCAXwhAgwBCyADQoCAgICAgICACFINACACQgGDIAJ8IQILIAJCgICAgICAgAiFIAIgAkL/////////B1YiARshAiABrQshAyAAQSBqJAAgBkKAgICAgICAgIB/gyADQjSGhCAChL85AwAL3BcDEn8BfAN+IwBBsARrIgskACALQQA2AiwCQCABvSIZQgBTBEAjAUEKaiEUQQEhECABmiIBvSEZDAELIARBgBBxBEAjAUENaiEUQQEhEAwBCyMBQQpqIgZBBmogBkEBaiAEQQFxIhAbIRQgEEUhFwsCQCAZQoCAgICAgID4/wCDQoCAgICAgID4/wBRBEAgAEEgIAIgEEEDaiIHIARB//97cRAPIAAgFCAQEA4gACMBIgZB2whqIAZBhQtqIAVBIHEiAxsgBkGICWogBkGRC2ogAxsgASABYhtBAxAOIABBICACIAcgBEGAwABzEA8gAiAHIAIgB0obIQ0MAQsgC0EQaiERAkACQAJAIAEgC0EsahBkIgEgAaAiAUQAAAAAAAAAAGIEQCALIAsoAiwiBkEBazYCLCAFQSByIhVB4QBHDQEMAwsgBUEgciIVQeEARg0CIAsoAiwhDAwBCyALIAZBHWsiDDYCLCABRAAAAAAAALBBoiEBC0EGIAMgA0EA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9QBqKAIALQCvATYCCCAAIAc2AgQgACAGNgIAIBBBkAFqJAAL2QEBA38jAEEwayIBJAAgASMMIgIoAgA2AiggASACKAIMQQF0NgIgIAEgADYCLCABIAEpAig3AxAgASACKAIQNgIkIAEgASkCIDcDCCABIAIoAgg2AhwgASACKAIEQQF0NgIYIAEgASkCGDcDACABKAIUKAIIIQMCfwJ/IAEoAhAoAgAiAEEBcQRAQf//AyAAQRB2IgJB//8DRg0CGiAAQYD+A3FBCHYMAQtB//8DIAAvASoiAkH//wNGDQEaIAAvASgLIQAgAyACIABB//8DcRArCyABQTBqJAALdwECfyMAQTBrIgEkACABIwwiAigCADYCKCABIAIoAgxBAXQ2AiAgASAANgIsIAEgASkCKDcDECABIAIoAhA2AiQgASABKQIgNwMIIAEgAigCCDYCHCABIAIoAgRBAXQ2AhggASABKQIYNwMAIAEQWSABQTBqJAALmwEBAn8jAEEwayIBJAAgASMMIgIoAgA2AiggASACKAIMQQF0NgIgIAEgADYCLCABIAEpAig3AxAgASACKAIQNgIkIAEgASkCIDcDCCABIAIoAgg2AhwgASACKAIEQQF0NgIYIAEgASkCGDcDAAJ/IAEoAhAoAgAiAEEBcQRAIABBA3ZBAXEMAQsgAC8BLEECdkEBcQsgAUEwaiQAC5sBAQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwACfyABKAIQKAIAIgBBAXEEQCAAQQV2QQFxDAELIAAvASxBCXZBAXELIAFBMGokAAveAQECfyMAQTBrIgEkACABIwwiAigCADYCKCABIAIoAgxBAXQ2AiAgASAANgIsIAEgASkCKDcDECABIAIoAhA2AiQgASABKQIgNwMIIAEgAigCCDYCHCABIAIoAgRBAXQ2AhggASABKQIYNwMAAn8CQCABKAIMIgBB//8DcUUEQCABKAIQKAIAIgBBAXEEQCAAQYD+A3FBCHYhAAwCCyAALwEoIQALIABB//8DcUH//wNHDQBBAQwBCyABKAIUKAIIKAJMIABB//8DcUEBdGovAQBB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IQIMAQtBBCADQQVsECohAiABIAEpAng3AzAgASABKQJwNwMoIAEgASkCaDcDICMBQbD1AGoiACABQSBqEC0gABAsGiACIQADQCABQdAAaiMBQbD1AGoQECABIAEpAmA3AxggASABKQJYNwMQIAEgASkCUDcDCCABQQhqEEIEQCABKAJQIQQgASgCWCEFIAEoAmAhBiABKAJUIQcgACABKAJcNgIQIAAgBzYCCCAAIAY2AgAgACAFQQF2NgIMIAAgBEEBdjYCBCAIQQFqIgggA0YNAiAAQRRqIQALIwFBsPUAahAcDQALCyMMIgAgAjYCBCAAIAM2AgAgAUGAAWokAAvNAwEIfyMAQYABayIBJAAgASMMIgIoAgA2AnggASACKAIMQQF0NgJwIAEgADYCfCABIAEpAng3AzAgASACKAIQNgJ0IAEgASkCcDcDKCABIAIoAgg2AmwgASACKAIEQQF0NgJoIAEgASkCaDcDIEEAIQACQCABKAIwKAIAIgJBAXENACACKAIkRQ0AIAIoAjAhAAsCQCAAIgRFBEBBACEADAELQQQgBEEFbBAqIQAgASABKQJ4NwMYIAEgASkCcDcDECABIAEpAmg3AwgjAUGw9QBqIgIgAUEIahAtIAIQLBogAUHQAGogAhAQIAEoAlAhAiABKAJYIQUgASgCYCEDIAEoAlQhBiAAIAEoAlw2AhAgACAGNgIIIAAgAzYCACAAIAVBAXY2AgwgACACQQF2NgIEIARBAUYNAEEBIQUgACECA0AjAUGw9QBqIgMQHBogAUE4aiADEBAgASgCOCEDIAEoAkAhBiABKAJIIQcgASgCPCEIIAIgASgCRDYCJCACIAg2AhwgAiAHNgIUIAIgBkEBdjYCICACIANBAXY2AhggAkEUaiECIAVBAWoiBSAERw0ACwsjDCICIAA2AgQgAiAENgIAIAFBgAFqJAALgQICBn8BfiMAQTBrIgEkACABIwwiAigCADYCKCABIAIoAgxBAXQ2AiAgASAANgIsIAEgASkCKDcDECABIAIoAhA2AiQgASABKQIgNwMIIAEgAigCCDYCHCABIAIoAgRBAXQ2AhggASABKQIYNwMAIwBBEGsiBCQAIAEoAhQoAgghACABKAIQKQIAIQdBASECAkACQAJAIAEvAQwiA0H+/wNrDgIAAgELQQAhAgwBCyAAKAJIIANBA2xqLQAAIQILIAcgByAEQQ9qQQEgACADIAJBAXEiAhBaQQFqIgUjCCgCABEAACIGIAUgACADIAIQWhogBEEQaiQAIAFBMGokACAGC3oBAn8jAEEwayIBJAAgASMMIgIoAgA2AiggASACKAIMQQF0NgIgIAEgADYCLCABIAEpAig3AxAgASACKAIQNgIkIAEgASkCIDcDCCABIAIoAgg2AhwgASACKAIEQQF0NgIYIAEgASkCGDcDACABEFsgAUEwaiQAQQF2C3sBAn8jAEEwayIBJAAgASMMIgIoAgA2AiggASACKAIMQQF0NgIgIAEgADYCLCABIAEpAig3AxAgASACKAIQNgIkIAEgASkCIDcDCCABIAIoAgg2AhwgASACKAIEQQF0NgIYIAEgASkCGDcDACABKAIAIAFBMGokAEEBdguWAQECfyMAQUBqIgEkACABIwwiAigCADYCOCABIAIoAgxBAXQ2AjAgASAANgI8IAEgASkCODcDGCABIAIoAhA2AjQgASABKQIwNwMQIAEgAigCCDYCLCABIAIoAgRBAXQ2AiggASABKQIoNwMIIAFBIGogAUEIahBEIAIgASgCIDYCACACIAEoAiRBAXY2AgQgAUFAayQAC54BAQJ/IwBBQGoiASQAIAEjDCICKAIANgI4IAEgAigCDEEBdDYCMCABIAA2AjwgASABKQI4NwMYIAEgAigCEDYCNCABIAEpAjA3AxAgASACKAIINgIsIAEgAigCBEEBdDYCKCABIAEpAig3AwggASABKAIMNgIgIAEgASgCEDYCJCACIAEoAiA2AgAgAiABKAIkQQF2NgIEIAFBQGskAAvXAgEGfyMAQfAAayIBJAAgASMMIgIoAgA2AmggASACKAIMQQF0NgJgIAEgADYCbCABIAIoAgg2AlwgASACKAIQNgJkIAEgAigCBEEBdDYCWCABIAIoAhhBAXQ2AlQgASACKAIUNgJQIAIoAiAhACACKAIcIQMgASABKQJoNwMoIAEgASkCYDcDICABIAM2AkggASABKQJYNwMYIAEgAEEBdDYCTCABIAEpAlA3AxAgASABKQJINwMIIwBBIGsiACQAIAEoAgwhAyABKAIIIQQgASgCFCEFIAEoAhAhBiAAIAEpAig3AxggACABKQIgNwMQIAAgASkCGDcDCCABQTBqIABBCGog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IAMgASgCJDYCCCADIAEoAjA2AgAgAyABKAIoQQF2NgIMIAMgASgCIEEBdjYCBCABQdAAaiQAC50BAQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwBBASEAAkAgASgCECgCACICQQFxDQAgAigCJEUNACACKAI4QQFqIQALIAFBMGokACAAC+4BAQN/IwBB0ABrIgEkACABIwwiAigCADYCSCABQUBrIgMgAigCDEEBdDYCACABIAA2AkwgASABKQJINwMYIAEgAigCEDYCRCABIAMpAgA3AxAgASACKAIINgI8IAEgAigCBEEBdDYCOCABIAEpAjg3AwgjAEEgayIAJAAgACABKQIYNwMYIAAgASkCEDcDECAAIAEpAgg3AwggAUEgaiAAQQhqQQAQVyAAQSBqJAAgAiABKAIsNgIQIAIgASgCJDYCCCACIAEoAjA2AgAgAiABKAIoQQF2NgIMIAIgASgCIEEBdjYCBCABQdAAaiQAC+4BAQN/IwBB0ABrIgEkACABIwwiAigCADYCSCABQUBrIgMgAigCDEEBdDYCACABIAA2AkwgASABKQJINwMYIAEgAigCEDYCRCABIAMpAgA3AxAgASACKAIINgI8IAEgAigCBEEBdDYCOCABIAEpAjg3AwgjAEEgayIAJAAgACABKQIYNwMYIAAgASkCEDcDECAAIAEpAgg3AwggAUEgaiAAQQhqQQAQWCAAQSBqJAAgAiABKAIsNgIQIAIgASgCJDYCCCACIAEoAjA2AgAgAiABKAIoQQF2NgIMIAIgASgCIEEBdjYCBCABQdAAaiQACyoBAn8CQCAAKAIgIgNFDQAgASADSw0AIAAoAjwgAUECdGooAgAhAgsgAgtZACMBQbjzAGokByMBQbDzAGokCCMBQbzzAGokCSMBQbTzAGokCiMBQej0AGokCyMBQYD1AGokDCMBQYT7AGokDSMBQYj7AGokDiMBQfD0AGpBAEGcBvwLAAvuAQEDfyMAQdAAayIBJAAgASMMIgIoAgA2AkggAUFAayIDIAIoAgxBAXQ2AgAgASAANgJMIAEgASkCSDcDGCABIAIoAhA2AkQgASADKQIANwMQIAEgAigCCDYCPCABIAIoAgRBAXQ2AjggASABKQI4NwMIIwBBIGsiACQAIAAgASkCGDcDGCAAIAEpAhA3AxAgACABKQIINwMIIAFBIGogAEEIakEBEFcgAEEgaiQAIAIgASgCLDYCECACIAEoAiQ2AgggAiABKAIwNgIAIAIgASgCKEEBdjYCDCACIAEoAiBBAXY2AgQgAUHQAGokAAvuAQEDfyMAQdAAayIBJAAgASMMIgIoAgA2AkggAUFAayIDIAIoAgxBAXQ2AgAgASAANgJMIAEgASkCSDcDGCABIAIoAhA2AkQgASADKQIANwMQIAEgAigCCDYCPCABIAIoAgRBAXQ2AjggASABKQI4NwMIIwBBIGsiACQAIAAgASkCGDcDGCAAIAEpAhA3AxAgACABKQIINwMIIAFBIGogAEEIakEBEFggAEEgaiQAIAIgASgCLDYCECACIAEoAiQ2AgggAiABKAIwNgIAIAIgASgCKEEBdjYCDCACIAEoAiBBAXY2AgQgAUHQAGokAAvFAQEDfyMAQdAAayICJAAgAiMMIgMoAgA2AkggAkFAayIEIAMoAgxBAXQ2AgAgAiAANgJMIAIgAikCSDcDGCACIAMoAhA2AkQgAiAEKQIANwMQIAIgAygCCDYCPCACIAMoAgRBAXQ2AjggAiACKQI4NwMIIAJBIGogAkEIaiABQf//A3EQQCADIAIoAiw2AhAgAyACKAIkNgIIIAMgAigCMDYCACADIAIoAihBAXY2AgwgAyACKAIgQQF2NgIEIAJB0ABqJAAL8AEBA38jAEHQAGsiAiQAIAIjDCIDKAIANgJIIAJBQGsiBCADKAIMQQF0NgIAIAIgADYCTCACIAIpAkg3AxggAiADKAIQNgJEIAIgBCkCADcDECACIAMoAgg2AjwgAiADKAIEQQF0NgI4IAIgAikCODcDCCMAQSBrIgAkACAAIAIpAhg3AxggACACKQIQNwMQIAAgAikCCDcDCCACQSBqIABBCGogAUEAEEEgAEEgaiQAIAMgAigCLDYCECADIAIoAiQ2AgggAyACKAIwNgIAIAMgAigCKEEBdjYCDCADIAIoAiBBAXY2AgQgAkHQAGokAAvwAQEDfyMAQdAAayICJAAgAiMMIgMoAgA2AkggAkFAayIEIAMoAgxBAXQ2AgAgAiAANgJMIAIgAikCSDcDGCACIAMoAhA2AkQgAiAEKQIANwMQIAIgAygCCDYCPCACIAMoAgRBAXQ2AjggAiACKQI4NwMIIwBBIGsiACQAIAAgAikCGDcDGCAAIAIpAhA3AxAgACACKQIINwMIIAJBIGogAEEIaiABQQEQQSAAQSBqJAAgAyACKAIsNgIQIAMgAigCJDYCCCADIAIoAjA2AgAgAyACKAIoQQF2NgIMIAMgAigCIEEBdjYCBCACQdAAaiQAC5oBAQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwBBACEAAkAgASgCECgCACICQQFxDQAgAigCJEUNACACKAI0IQALIAFBMGokACAAC5oBAQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwBBACEAAkAgASgCECgCACICQQFxDQAgAigCJEUNACACKAIwIQALIAFBMGokACAAC5wBAQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwACfyABKAIQKAIAIgBBAXEEQCAAQYD+A3FBCHYMAQsgAC8BKAtB//8DcSABQTBqJAAL+gEBA38jAEHQAGsiASQAIAEjDCICKAIANgJIIAFBQGsiAyACKAIMQQF0NgIAIAEgADYCTCABIAEpAkg3AxggASACKAIQNgJEIAEgAykCADcDECABIAIoAgg2AjwgASACKAIEQQF0NgI4IAEgASkCODcDCCACKAIUQQF0IQMjAEEgayIAJAAgACABKQIYNwMYIAAgASkCEDcDECAAIAEpAgg3AwggAUEgaiAAQQhqIANBABBWIABBIGokACACIAEoAiw2AhAgAiABKAIkNgIIIAIgASgCMDYCACACIAEoAihBAXY2AgwgAiABKAIgQQF2NgIEIAFB0ABqJAAL+gEBA38jAEHQAGsiASQAIAEjDCICKAIANgJIIAFBQGsiAyACKAIMQQF0NgIAIAEgADYCTCABIAEpAkg3AxggASACKAIQNgJEIAEgAykCADcDECABIAIoAgg2AjwgASACKAIEQQF0NgI4IAEgASkCODcDCCACKAIUQQF0IQMjAEEgayIAJAAgACABKQIYNwMYIAAgASkCEDcDECAAIAEpAgg3AwggAUEgaiAAQQhqIANBARBWIABBIGokACACIAEoAiw2AhAgAiABKAIkNgIIIAIgASgCMDYCACACIAEoAihBAXY2AgwgAiABKAIgQQF2NgIEIAFB0ABqJAALiQQBCX8jAEGAAWsiAiQAIAIjDCIDKAIANgJ4IAIgAygCDEEBdDYCcCACIAA2AnwgAiACKQJ4NwMwIAIgAygCEDYCdCACIAIpAnA3AyggAiADKAIINgJsIAIgAygCBEEBdDYCaCACIAIpAmg3AyAgAkHUAGogAkEgahBxAkAgAUUEQEEAIQMMAQsgAiACKQJ4NwMYIAIgAikCcDcDECACIAIpAmg3AwggAkHUAGoiACACQQhqEC0gABAsGkEAIQBBACEDA0AgAyEEAkADQCACQdQAaiIDEG4gAUYNASADEBwNAAsgBCEDDAILIAJBPGogAkHUAGoiAxAQIAMQHAJAIARBBWoiAyAATQ0AQQggAEEBdCIAIAMgACADSxsiACAAQQhNGyIAQQJ0IQYgBQRAIAUgBiMHKAIAEQEAIQUMAQsgBiMIKAIAEQAAIQULIAUgBEECdGoiBEIANwIAIARBADYCECAEQgA3AgggAigCPCEGIAIoAkQhCCACKAJMIQkgAigCQCEKIAUgA0ECdGoiBEEEayACKAJINgIAIARBDGsgCjYCACAEQRRrIAk2AgAgBEEIayAIQQF2NgIAIARBEGsgBkEBdjYCAA0ACwsgAigCWCIABEAgACMJKAIAEQIACyACQQA2AmAgAkIANwJYIwwiACAFNgIEIAAgA0EFbjYCACACQYABaiQAC60IAQ1/IwBBMGsiBCQAIAQjDCIFKAIANgIoIAQgBSgCDEEBdDYCICAEIAA2AiwgBCAEKQIoNwMQIAQgBSgCEDYCJCAEIAQpAiA3AwggBCAFKAIINgIcIAQgBSgCBEEBdDYCGCAEIAQpAhg3AwACfwJAIAQoAhAiACgCACICQQFxDQAgBCgCFCEMA0AgACEFIAIoAiRFDQFBACELIAIvAUQiAARAIAwoAggiBygCVCAHLwEkIABsQQF0aiELCyACKAIkIg5FDQECfyACIA5BA3RrIgAoAgAiA0EBcSIHRQRAIAMvASxBAnZBAXEMAQsgA0EDdkEBcQsiCEUhCUEAIQICQCAIDQAgC0UNACALLwEAIQJBASEJCwJAAkACQAJAAkACQCACQf7/A2sOAgECAAsgAkUEQCAHRQRAIAMvASwiB0EBcUUNAiAHQQF2QQFxRQ0CDAMLIANBAnFFDQEgA0ECdkEBcQ0CDAELIAwoAggoAkggAkEDbGotAAFBAXENAQtBACEKIAAoAgAiAkEBcQ0BIAIoAiRFDQEgASACKAI0IgpJDQIMAQtBASEKIAFFDQILQQEhBiAOQQFGDQMDQEEAIQICfyAAIAZBA3RqIgcoAgAiA0EBcSIIBEAgA0EDdkEBcQwBCyADLwEsQQJ2QQFxC0UEQCALBH8gCyAJQQF0ai8BAAVBAAshAiAJQQFqIQkLAn8CQAJAAkACQAJAIAJB/v8Daw4CAgEACwJAIAJFBEAgCEUNASADQQJxRQ0DIANBAnZBAXENAgwDCyAMKAIIKAJIIAJBA2xqLQABQQFxRQ0CDAELIAMvASwiCEEBcUUNASAIQQF2QQFxRQ0BCyABIApHDQEMBgtBACEDIAcoAgAiAkEBcQ0BIAIoAiRFDQEgASAKayIIIAIoAjQiA08NASAHIQAgCCEBDAQLIApBAWoMAQsgAyAKagshCiAGQQFqIgYgDkcNAAsMAwsCf0EAIAwoAggiBygCIEUNABpBACAHKAJAIAUoAgAvAURBAnRqIgUvAQIiCEUNABogCUEBayEDIAcoAkQgBS8BAEECdGoiBiAIQQJ0aiEFA0ACQCAGLQADDQAgAyAGLQACRw0AIAcoAjwgBi8BAEECdGooAgAMAgsgBkEEaiIGIAVHDQALQQALIgUgDSAFGyENIAJBAXFFDQEMAgsLIANBAXEEfyADQQN2QQFxBSADLwEsQQJ2QQFxCw0AAkAgDCgCCCIAKAIgRQ0AIAAoAkAgBSgCAC8BREECdGoiAS8BAiIFRQ0AIAlBAWshByAAKAJEIAEvAQBBAnRqIgYgBUECdGohAQNAAkAgBi0AAw0AIAcgBi0AAkcNACAAKAI8IAYvAQBBAnRqKAIAIgAgDSAAGwwECyAGQQRqIgYgAUcNAAsLIA0MAQtBAAsgBEEwaiQAC6oHAQ1/IwBBMGsiAyQAIAMjDCIEKAIANgIoIAMgBCgCDEEBdDYCICADIAA2AiwgAyADKQIoNwMQIAMgBCgCEDYCJCADIAMpAiA3AwggAyAEKAIINgIcIAMgBCgCBEEBdDYCGCADIAMpAhg3AwACfwJAIAMoAhAiACgCACICQQFxDQAgAygCFCENA0AgACEEIAIoAiRFDQFBACEKIAIvAUQiAARAIA0oAggiBSgCVCAFLwEkIABsQQF0aiEKCyACKAIkIg5FDQECfyACIA5BA3RrIgAoAgAiAkEBcSIFRQRAIAIvASxBAnZBAXEMAQsgAkEDdkEBcQsiCEUhCUEAIQYCQCAIDQAgCkUNACAKLwEAQQBHIQZBASEJCwJAAkACQAJ/IAVFBEAgAi8BLEEBcQwBCyACQQF2QQFxCyAGckEBcUUEQEEAIQYgACgCACICQQFxDQEgAigCJEUNASABIAIoAjAiBk8NAQwCC0EBIQYgAUUNAgtBASEHIA5BAUYNAwNAQQAhCwJ/IAAgB0EDdGoiBSgCACICQQFxIggEQCACQQN2QQFxDAELIAIvASxBAnZBAXELRQRAIAoEfyAKIAlBAXRqLwEAQQBHBUEACyELIAlBAWohCQsCfwJAAkAgCAR/IAJBAXZBAXEFIAIvASxBAXELIAtyQQFxBEAgASAGRw0BDAYLQQAhCyAFKAIAIgJBAXENASACKAIkRQ0BIAEgBmsiCCACKAIwIgtPDQEgBSEAIAghAQwECyAGQQFqDAELIAYgC2oLIQYgB0EBaiIHIA5HDQALDAMLAn9BACANKAIIIgUoAiBFDQAaQQAgBSgCQCAEKAIALwFEQQJ0aiIELwECIghFDQAaIAlBAWshBiAFKAJEIAQvAQBBAnRqIgcgCEECdGohBANAAkAgBy0AAw0AIAYgBy0AAkcNACAFKAI8IAcvAQBBAnRqKAIADAILIAdBBGoiByAERw0AC0EACyIEIAwgBBshDCACQQFxRQ0BDAILCyACQQFxBH8gAkEDdkEBcQUgAi8BLEECdkEBcQsNAAJAIA0oAggiACgCIEUNACAAKAJAIAQoAgAvAURBAnRqIgEvAQIiBEUNACAJQQFrIQUgACgCRCABLwEAQQJ0aiICIARBAnRqIQEDQAJAIAItAAMNACAFIAItAAJHDQAgACgCPCACLwEAQQJ0aigCACIAIAwgABsMBAsgAkEEaiICIAFHDQALCyAMDAELQQALIANBMGokAAt3AQJ/IwBBMGsiASQAIAEjDCICKAIANgIoIAEgAigCDEEBdDYCICABIAA2AiwgASABKQIoNwMQIAEgAigCEDYCJCABIAEpAiA3AwggASACKAIINgIcIAEgAigCBEEBdDYCGCABIAEpAhg3AwAgARBDIAFBMGokAAt1AQF/IwBBMGsiASQAIAEgADYCHCABIwwiACkDADcCICABIAApAwg3AiggAUEEaiABQRxqEBAgACABKAIQNgIQIAAgASgCCDYCCCAAIAEoAhQ2AgAgACABKAIMQQF2NgIMIAAgASgCBEEBdjYCBCABQTBqJAALRQEBfyMAQSBrIgEkACABIAA2AgwgASMMIgApAwA3AhAgASAAKQMINwIYIAEoAhAgASgCFEEcbGpBBGsoAgAgAUEgaiQAC/MBAQd/IwBBIGsiASQAIAEgADYCDCABIwwiACkDADcCECABIAApAwg3AhhBACEAIAEoAhQiBUECTwRAIAEoAhAhBkEBIQMDQAJAAn8CQAJAIAYgA0EcbGoiBCgCACgCACICQQFxBEAgAkECcQ0BIAJBA3ZBAXEMAwsgAi8BLCICQQFxRQ0BCyAAQQFqIQAMAgsgAkECdkEBcQsNACAEQRxrKAIAKAIALwFEIgJFDQAgACABKAIMKAIIIgcoAlQgBy8BJCACbEEBdGogBCgCFEEBdGovAQBBAEdqIQALIANBAWoiAyAFRw0ACwsgAUEgaiQAIAALOAEBfyMAQSBrIgEkACABIAA2AgwgASMMIgApAwA3AhAgASAAKQMINwIYIAFBDGoQbiABQSBqJAALZwEBfyMAQdAAayIBJAAgASAANgI8IAEjDCIAKQMANwJAIAEgACkDCDcCSCABQSRqIAFBPGoQECABIAEpAjQ3AxggASABKQIsNwMQIAEgASkCJDcDCCABQQhqEFsgAUHQAGokAEEBdgtlAQF/IwBB0ABrIgEkACABIAA2AjwgASMMIgApAwA3AkAgASAAKQMINwJIIAFBJGogAUE8ahAQIAEgASkCNDcDGCABIAEpAiw3AxAgASABKQIkNwMIIAEoAgggAUHQAGokAEEBdgt9AQF/IwBB0ABrIgEkACABIAA2AjwgASMMIgApAwA3AkAgASAAKQMINwJIIAFBJGogAUE8ahAQIAEgASkCNDcDECABIAEpAiw3AwggASABKQIkNwMAIAFBHGogARBEIAAgASgCHDYCACAAIAEoAiBBAXY2AgQgAUHQAGokAAuIAQEBfyMAQdAAayIBJAAgASAANgI8IAEjDCIAKQMANwJAIAEgACkDCDcCSCABQSRqIAFBPGoQECABIAEpAjQ3AxAgASABKQIsNwMIIAEgASkCJDcDACABIAEoAgQ2AhwgASABKAIINgIgIAAgASgCHDYCACAAIAEoAiBBAXY2AgQgAUHQAGokAAtCAQF/IwBBMGsiASQAIAEgADYCHCABIwwiACkDADcCICABIAApAwg3AiggAUEEaiABQRxqEBAgASgCFCABQTBqJAALhQEBAX8jAEHQAGsiASQAIAEgADYCPCABIwwiACkDADcCQCABIAApAwg3AkggAUEkaiABQTxqEBAgASABKQI0NwMYIAEgASkCLDcDECABIAEpAiQ3AwgCfyABKAIYKAIAIgBBAXEEQCAAQQV2QQFxDAELIAAvASxBCXZBAXELIAFB0ABqJAALZAEBfyMAQdAAayIBJAAgASAANgI8IAEjDCIAKQMANwJAIAEgACkDCDcCSCABQSRqIAFBPGoQECABIAEpAjQ3AxggASABKQIsNwMQIAEgASkCJDcDCCABQQhqEEIgAUHQAGokAAtkAQF/IwBB0ABrIgEkACABIAA2AjwgASMMIgApAwA3AkAgASAAKQMINwJIIAFBJGogAUE8ahAQIAEgASkCNDcDGCABIAEpAiw3AxAgASABKQIkNwMIIAFBCGoQWSABQdAAaiQAC2QBAX8jAEHQAGsiASQAIAEgADYCPCABIwwiACkDADcCQCABIAApAwg3AkggAUEkaiABQTxqEBAgASABKQI0NwMYIAEgASkCLDcDECABIAEpAiQ3AwggAUEIahBDIAFB0ABqJAALTAECfyMAQSBrIgEkACABIAA2AgwgASMMIgApAwA3AhAgASAAKQMINwIYIAFBDGoQOCAAIAEpAhA3AwAgACABKQIYNwMIIAFBIGokAAvKBwIMfwF+IwBBIGsiAyQAIAMgADYCDCADIwwiDSkDADcCECADIA0pAwg3AhggASEJIwBB0ABrIgIkACADKAIUIQAgAygCECEHA0AgByAAQQFrIgFBHGxqIggoAhghCyAIKAIAKAIAIQYCQAJAIAFFBEBBASEFIAZBAXFFDQFBACEEDAILAkACfyAGQQFxIgwEQCAGQQJxBEBBACEEQQEhBQwFCyAGQQN2QQFxDAELQQEhBSAGLwEsIgRBAXENAiAEQQJ2QQFxCw0AIAhBHGsoAgAoAgAvAUQiBUUNAEEAIQQgAygCDCgCCCIKKAJUIAovASQgBWxBAXRqIAgoAhRBAXRqLwEAQQBHIQUgDEUNAQwCC0EAIQVBACEEIAwNAQsgBigCJEUEQEEAIQQMAQsgBigCOCEECwJAAkAgCSALSQ0AIAUgC2ogBGogCU0NAANAAkACQAJAIAcgAEEcbGoiCEEcaygCACILKAIAIgVBAXEEQCADKAIMIQEMAQsgAygCDCEBIAUoAiQNAQsgAiABNgIQIAJCADcDCCACQQA2AiwgAkIANwIkIAJCADcCHCACQgA3AhQMAQsgASgCCCEGIAUvAUQiBAR/IAYoAlQgBi8BJCAEbEEBdGoFQQALIQwgCEEEaygCACEEAkACQCAAQQFrIgpFDQAgBS8BLCIFQQFxDQAgBUEEcQ0BIAcgCkEcbGoiBUEcaygCACgCAC8BRCIKRQ0BIAQgBigCVCAGLwEkIApsQQF0aiAFKAIUQQF0ai8BAEEAR2ohBAwBCyAEQQFqIQQLIAspAgAhDiACIAE2AhAgAiAONwMIIAIgCEEYayIBKAIINgIcIAIgASkCADcCFCACIAw2AiwgAkIANwMgIAIgBDYCKCAEIAlLDQMLA0AgAkEIaiACQTBqIAJBzwBqECVFDQMgAigCKCAJTQ0ACyADIABBAWoiASADKAIYIgRLBH9BCCAEQQF0IgAgASAAIAFLGyIAIABBCE0bIgFBHGwhAAJ/IAcEQCAHIAAjBygCABEBAAwBCyAAIwgoAgARAAALIQcgAyABNgIYIAMoAhQiAEEBagUgAQs2AhQgAyAHNgIQIAcgAEEcbGoiACACKQIwNwIAIAAgAigCSDYCGCAAIAJBQGspAgA3AhAgACACKQI4NwIIIAItAE9BAUYEQCACKAJIIAlGDQMLIAMoAhAhByADKAIUIQAMAAsACyAAQQJJDQAgAyABNgIUIAEhAAwBCwsgAkHQAGokACANIAMpAhA3AwAgDSADKQIYNwMIIANBIGokAAvzBAINfwF+IwBBIGsiBiQAIAYgADYCDCAGIwwiCSkDADcCECAGIAkpAwg3AhhBASELAkAgBkEMaiIKIwJBD2oQSiINRQ0AIAooAgQgCigCCEEcbGoiAEEYayICKAIADQAgAEEQaygCAEUNACAAQQxrKAIAIQcgAEE4aygCACIBLQAAQQFxRQRAIAEoAgAiASABKAIkQQN0ayEDCyAAQTBrKQIAIQ4gAEE0aygCACEBIAIgBwR/An8gAygCACICQQFxBEAgASADLQAHIgJqIQggDkIgiKchBCAOpwwBC0EAIA5CIIinIAIoAhQiBRshBCACKAIQIAFqIQggAigCGCECIAUgDqdqC60gAiAEaq1CIIaEIQ5BASECIAdBAUcEQANAAkAgAyACQQN0aiIEKAIAIgFBAXEEQCAELQAHIgEgBC0ABmohDCAELQAFQQ9xIQUgBC0ABCEEDAELQQAgASgCDCABKAIUIgUbIQQgASgCECABKAIEaiEMIAUgASgCCGohBSABKAIYIQELIAUgDqdqrSABIARqQQAgDkIgiKcgBRtqrUIghoQhDiAIIAxqIQggAkEBaiICIAdHDQALCwJ/IAMgB0EDdGoiAigCACIDQQFxBEAgAi0ABUEPcSEBIAItAAQhBSACLQAGDAELIAMoAgwhBSADKAIIIQEgAygCBAsgASAOp2qtQQAgDkIgiKcgARsgBWqtQiCGhCEOIAhqBSABCzYCACAAQRRrIA43AgALAkACQAJAIA1BAWsOAgACAQsDQCAKEHBBAUYNAAsMAQtBACELCyAJIAYpAhA3AwAgCSAGKQIYNwMIIAZBIGokACALC04BAX8jAUH/CmohAgJAAkACQCABQf7/A2sOAgACAQsjAUH+CmoPC0EAIQIgACgCCCAAKAIEaiABTQ0AIAAoAjggAUECdGooAgAhAgsgAgtMAQJ/IwBBIGsiASQAIAEgADYCDCABIwwiACkDADcCECABIAApAwg3AhggAUEMahAcIAAgASkCEDcDACAAIAEpAhg3AwggAUEgaiQAC34CAX8BfiMAQTBrIgEkACABIAA2AhwgASMMIgApAwA3AiAgASAAKQMINwIoIAEgACgCFEEBdDYCGCABIAAoAhA2AhQgASABKQIUNwMIIAFBHGpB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BAsgESAWRgRAIAMhAAwECyAGIA5NDQAgAyEADAMLQgAhJEEAIQpBACEEQgAhIyABIAlJBEAgCSABayEEIBwgBmsiAEEAIAAgHE0brSAbIBsgFWsiAEEAIAAgG00bIAYgHEkbrUIghoQhIwsgASAMSQRAIAwgAWshCiAOIAZrIgBBACAAIA5NG60gESARIBVrIgBBACAAIBFNGyAGIA5JG61CIIaEISQLAn8gASAQTwRAQgAhJ0EADAELICVCIIinIgAgACAVayIFQQAgACAFTxsgJaciACAGSxutQiCGIAAgBmsiBUEAIAAgBU8brYQhJyAQIAFrCyEFAn8gByAJSwRAICghJiAJDAELICghJiAJIAcgCUYgCSAMRnENABogJSEmIAQiCiEFICMiJCEnIBALIRACQCADQQFqIgAgGU0NAEEIIBlBAXQiASAAIAAgAUkbIgEgAUEITRsiGUEobCEBIAgEQCAIIAEjBygCABEBACEIDAELIAEjCCgCABEAACEICyAIIANBKGxqIgMgJzcCICADIAU2AhwgAyAkNwIUIAMgCjYCECADICM3AgggAyAENgIEIAMgFDYCACAAIQMgJiElCyAGIA9qrSAgICFqQQAgFSAPG2qtQiCGhCEjIAchASACQQFqIgIgIkcNAAsLIAANAAsgCARAIAgjCSgCABECAAsgCyALKQIINwIQIA1BMGokACAXIAspAxA3AgAgCygCGCIABEACQCALKAIcIgJFDQBBACEDIAJBBE8EQCACQXxxIQUDQCAAIANBA3RqIgEoAgAjCSIEKAIAEQIAIAEoAgggBCgCABECACABKAIQIAQoAgARAgAgASgCGCAEKAIAEQIAIANBBGohAyAdQQRqIh0gBUcNAAsLIAJBA3EiAkUNAANAIAAgA0EDdGooAgAjCSgCABECACADQQFqIQMgHkEBaiIeIAJHDQALCyAAIwkoAgARAgALIAsoAiQiAARAIAAjCSgCABECAAsgC0EwaiQAIBJBMGokAAv8AQIGfwF+IwBBMGsiASQAIwwiAigCFCABIAIoAhxBAXQ2AiwgASACKAIYNgIoIAEgASkCKDcDCEEBdCEGIAEpAgghBwJ/IAAoAgAiA0EBcQRAIAAtAAVBD3EhBCAALQAEIQUgAC0ABgwBCyADKAIMIQUgAygCCCEEIAMoAgQLIQMgASAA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An8gBSgCjAkiAARAIAUgAEEBayIANgKMCSAFKAKICSAAQQN0aigCAAwBC0HMACMIKAIAEQAACyESIApBADYC+AEgCkIANwPAASAKQgA3A8gBIApBADYC0AEgCkEBNgKMAiAKIAg2AogCIAogPTcDgAIgCkIANwPwASAKIAM2AuwBIApBADYC6AEgCkEANgLkASAKIAY7AeABIAogIDsB3gEgCkEAOwHaASAKQgA3A7gBIAogASACakHnAXFBmARyOwHcASASIAooAowCNgIAIBIgCigCiAI2AgQgEiAKKQOAAjcCCCASIAooAvgBNgIYIBIgCikD8AE3AhAgEiAKKALsATYCHCASIAooAugBNgIgIBIgCigC5AE2AiQgEiAKLwHgATsBKCASIAovAd4BOwEqIBIgCi8B3AE7ASwgEiAKLwHaATsBLiASIAooAtABNgJIIBJBQGsgCikDyAE3AgAgEiAKKQPAATcCOCASIAopA7gBNwIwIBNBBXQiDCAFKAKECSIBKAIAaiIDKAIAIQgCfyABKAIoIgAEQCABIABBAWsiADYCKCABKAIkIABBAnRqKAIADAELQaQBIwgoAgARAAALIhAgGTsBACAQQQJqQQBBkgH8CwAgEEIANwKYASAQQQE2ApQBIBBBADYCoAECQCAQAn8CQCAIBEAgECASrTcCFCAQIAg2AhAgEEEBOwGQASAQIAgpAgQ3AgQgECAIKAIMNgIMIBAgCCgCmAEiADYCmAEgECAIKAKgASICNgKgASAQIAgoApwBIg02ApwBIBJBAXEiAQ0BIBAgEi0ALUECcQR/QeIEBSASKAIgCyAAajYCmAEgEigCGEEAIBIoAgwgEigCFCIAG2ohCEEAIBAoAgwgACASKAIIaiIAGyEbIBAoAgggAGohHiAQKAIEIBIoAhAgEigCBGpqDAILIBBCADcCBCAQQQA2AgwMAgsgECAAIBJBGnRBH3VB4gRxajYCmAEgECgCDCEbIBAoAgghHkEAIQggECgCBAs2AgQgECAerSAIIBtqrUIghoQ3AgggEAJ/AkACQCABRQRAIBIoAiRFDQEgECASKAI4IA1qIBIvASxBAXFqIBIvAShB/v8DRmo2ApwBIBIoAjwMAwsgECANIBJBAXZBAXFqNgKcAQwBCyAQIA0gEi8BLEEBcWogEi8BKEH+/wNGajYCnAEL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ASACKQIANwIAIABBATYCZAJAAkAgACgCRCIDKAIUIgQgACgCICIBTQ0AIAQgAygCECICTQ0AIAEgAk0EQCAAIAMpAgA3AiQgACACNgIgIAIhAQtBACECIABBADYCaCAAKAJIRQ0BIAAoAmwiAyABTQRAIAEgACgCcCADakkNAgsgAEEANgJIIABCADcCbAwBC0EBIQIgAEEBNgJoIAMpAgghByAAQQA2AkggACAHNwIkIAAgBDYCICAAQgA3AmwLIABBADYCsAkgAEEANgIAIAAgAjYCdCAAQgA3AqgJIABBwAAjCCIBKAIAEQAANgKoCSAAQQQ2ArAJQYACIAEoAgARAAAhASAAQgA3ApQJIABCgICAgIAENwKMCSAAIAE2AogJIABBnAlqQQA2AgBBAUE4IwooAgARAQAiAUIANwIAIAFCADcCKCABQgA3AiAgAUIANwIYIAFCADcCECABQgA3AgggAUGAASMIKAIAEQAANgIAIAFBBDYCCCABKAIMIQIgASgCFEEDTQRAAn8gAgRAIAJBwAAjBygCABEBAAwBC0HAACMIKAIAEQAACyECIAFBBDYCFAsgASACNgIMIAEoAhghAiABKAIgQQNNBEACfyACBEAgAkHgACMHKAIAEQEADAELQeAAIwgoAgARAAALIQIgAUEENgIgCyABIAI2AhggASgCJCECIAEoAixBMU0EQAJ/IAIEQCACQcgBIwcoAgARAQAMAQtByAEjCCgCABEAAAshAiABQTI2AiwLIAEgAEGICWoiAzYCNCABIAI2AiQCfyABKAIoIgQEQCABIARBAWsiBDYCKCACIARBAnRqKAIADAELQaQBIwgoAgARAAALIgJBATsBACACQQJqQQBBkgH8CwAgAkIANwIEIAJBATYClAEgAkEANgIMIAJCADcCmAEgAkEANgKgASABIAI2AjAgARA+IABCADcC9AkgAEIANwK0CSAAIAE2AoQJIABB/AlqQgA3AgAgAEGECmpBADYCACAAQgA3ApQKIABCADcCiAogAEEANgKgCSAAQZwKakIANwIAIABBpApqQgA3AgAgAEEANgLACiAAQcMKakEANgAAIABB4AlqIQEgACgC4AkEQCAFIAEpAgA3AwggAyAFQQhqEAoLIAAoAugJBEAgBSAAQegJaikCADcDACADIAUQCgsgAUIANwIAIAFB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cmVjb3Zlcl90b19wcmV2aW91cyBzdGF0ZToldSwgZGVwdGg6JXUALCBzaXplOiV1AHNoaWZ0IHN0YXRlOiV1AHJlY292ZXJfd2l0aF9taXNzaW5nIHN5bWJvbDolcywgc3RhdGU6JXUAZGlmZmVyZW50X2luY2x1ZGVkX3JhbmdlICV1IC0gJXUAYWNjZXB0AHBhcnNlX2FmdGVyX2VkaXQAXHQAYWJvcnRpbmcgcmVkdWNlIHdpdGggdG9vIG1hbnkgdmVyc2lvbnMAaGFzX2NoYW5nZXMAc3dpdGNoIGZyb21fa2V5d29yZDolcywgdG9fd29yZF90b2tlbjolcwBzdGF0ZV9taXNtYXRjaCBzeW06JXMAc2VsZWN0X3NtYWxsZXJfZXJyb3Igc3ltYm9sOiVzLCBvdmVyX3N5bWJvbDolcwBzZWxlY3RfbmV3X2VhcmxpZXIgc3ltYm9sOiVzLCBvdmVyX3N5bWJvbDolcwBzZWxlY3RfZXhpc3RpbmdfZWFybGllciBzeW1ib2w6JXMsIG92ZXJfc3ltYm9sOiVzAHNlbGVjdF9leGlzdGluZyBzeW1ib2w6JXMsIG92ZXJfc3ltYm9sOiVzAGNhbnRfcmV1c2Vfbm9kZSBzeW1ib2w6JXMsIGZpcnN0X2xlYWZfc3ltYm9sOiVzAHNraXBfdG9rZW4gc3ltYm9sOiVzAGlnbm9yZV9lbXB0eV9leHRlcm5hbF90b2tlbiBzeW1ib2w6JXMAcmV1c2FibGVfbm9kZV9oYXNfZGlmZmVyZW50X2V4dGVybmFsX3NjYW5uZXJfc3RhdGUgc3ltYm9sOiVzAHJldXNlX25vZGUgc3ltYm9sOiVzAHBhc3RfcmV1c2FibGVfbm9kZSBzeW1ib2w6JXMAYmVmb3JlX3JldXNhYmxlX25vZGUgc3ltYm9sOiVzAGNhbnRfcmV1c2Vfbm9kZV8lcyB0cmVlOiVzAGJyZWFrZG93bl90b3Bfb2Zfc3RhY2sgdHJlZTolcwBjYW50X3JldXNlX2VtcHR5X25vZGUgdHJlZTolcwBkZXRlY3RfZXJyb3IgbG9va2FoZWFkOiVzACglcwBpc19lcnJvcgBza2lwX3VucmVjb2duaXplZF9jaGFyYWN0ZXIAbmFuAFxuAGlzX21pc3NpbmcAcmVzdW1lX3BhcnNpbmcAcmVjb3Zlcl9lb2YAaW5mAG5ld19wYXJzZQBjb25kZW5zZQBkb25lAGlzX2ZyYWdpbGUAY29udGFpbnNfZGlmZmVyZW50X2luY2x1ZGVkX3JhbmdlAHNraXAgY2hhcmFjdGVyOiVkAGNvbnN1bWUgY2hhcmFjdGVyOiVkAHNlbGVjdF9oaWdoZXJfcHJlY2VkZW5jZSBzeW1ib2w6JXMsIHByZWM6JWQsIG92ZXJfc3ltYm9sOiVzLCBvdGhlcl9wcmVjOiVkAHNoaWZ0X2V4dHJhAG5vX2xvb2thaGVhZF9hZnRlcl9ub25fdGVybWluYWxfZXh0cmEAX19ST09UX18AX0VSUk9SAE5BTgBNSVNTSU5HAElORgBJTlZBTElEAGxleGVkX2xvb2thaGVhZCBzeW06ACAwMDAwMDAwMDAwMDAQMDAALgAoJXMpAChudWxsKQAoTlVMTCkAKCIlcyIpACdcdCcAJ1xyJwAnXG4nAHNraXAgY2hhcmFjdGVyOiclYycAY29uc3VtZSBjaGFyYWN0ZXI6JyVjJwAnXDAnACIlcyIAKE1JU1NJTkcgAChVTkVYUEVDVEVEIAAlczogAAoKAAAAAAAAAAAAAAABAAAAAAAAAAAAAAD//////////wAAAAD/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHg8PDwAAAAAAAAAAAQAAAAEAAAACAAAAAQAAAAIAAAABAAAAAgAAAAEAAAACAAAAAAAAABIRExQVFhcYGRobHB0eHyAhESIjJBElJicoKSorLBEtLi8QEDAQEBAQEBAQMTIzEDQ1EBARERERERERERERERERERERERERERERERERNhERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERETcREREROBE5Ojs8PT4RERERERERERERERERERERERERERERERERERERERERERERERERERERERERPxAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBFAQRFCQ0RFRkdISUoRS0xNTk9QURBSU1RVVldYWVpbXF0QXl9gEBEREWFiYxAQEBAQEBAQEBARERERZBAQEBAQEBAQEBAQEBAQEBERZRAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBERZmcQEGhpERERERERERERERERERERERERERERERFqERFrEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBFsbRAQEBAQEBAQEG4QEBAQEBAQEBAQEBAQEBAQEBAQEBAQEG9wcXIQEBAQEBAQEHN0dRAQEBAQdncQEBAQeBAQeRAQEBAQEBAQEBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////////////wAAAAAAAAAA/v//B/7//wcAAAAAAAQgBP//f////3//////////////////////////////////w/8DAB9QAAAAAAAAAAAAACAAAAAAAN+8QNf///v///////////+///////////////////////8D/P///////////////////////////v///38C//////8BAAAAAP+/tgD///+HBwAAAP8H//////////7/w////////////////+8f/uH/nwAA////////AOD///////////////8DAP//////BzAE/////P8fAAD///8B/wcAAAAAAAD//98/AADw//gD////////////7//f4f/P//7/75/5///9xeOfWYCwz/8DEO6H+f///W3DhxkCXsD/PwDuv/v///3t478bAQDP/wAe7p/5///97eOfGcCwz/8CAOzHPdYYx//Dxx2BAMD/AADv3/3///3/498dYAfP/wAA79/9///97+PfHWBAz/8GAO/f/f/////n313wgM//APzs/3/8///7L3+AX//A/wwA/v////9//wc/IP8DAAAAANb3//+v//87XyD/8wAAAAABAAAA/wMAAP/+////H/7/A////v///x8AAAAAAAAAAP///////3/5/wP///////////8//////78g///////3////////////PX89//////89/////z1/Pf9//////////z3//////////wcAAAAA//8AAP////////////8/P/7//////////////////////////////////////////////////////////5////7//wf////////////H/wH/3w8A//8PAP//DwD/3w0A////////z///AYAQ/wMAAAAA/wP//////////////wH//////wf//////////z8A////f/8P/wHA/////z8fAP//////D////wP/AwAAAAD///8P/////////3/+/x8A/wP/A4AAAAAAAAAAAAAAAP///////+//7w//AwAAAAD///////P///////+//wMA////////fwD/4///////P/8B///////nAAAAAADebwT///////////////////////////////8AAAAAgP8fAP//Pz//////Pz//qv///z/////////fX9wfzw//H9wfAAAAAAAAAAAAAAAAAAACgAAA/x8AAAAAAAAAAAAAAACE/C8+UL3/8+BDAAD//////wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////////AwAA//////9///////9//////////////////////x94DAD/////vyD/////////gAAA//9/AH9/f39/f39//////wAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAP4DPh/+////////////f+D+//////////////fg///////+/////////////38AAP///wcAAAAAAAD///////////////////////////////8/AAAAAAAAAAAA////////////////////////////////////////AAD//////////////////////x8AAAAAAAAAAP//////P/8f////DwAA//////9/8I///////////////////wAAAACA//z////////////////5////////fAAAAAAAgP+//////wAAAP///////w8A//////////8vAP8DAAD86P//////B/////8HAP///x/////////3/wCA/wP///9/////////fwD/P/8D//9//P////////9/BQAAOP//PAB+fn4Af3////////f/AP///////////////////wf/A///////////////////////////DwD//3/4//////8P/////////////////z//////////////////AwAAAAB/APjg//1/X9v/////////////////AwAAAPj///////////////8/AAD///////////z///////8AAAAAAP8PAAAAAAAAAAAAAAAAAADf/////////////////////x8AAP8D/v//B/7//wfA/////////////3/8/PwcAAAAAP/v//9///+3/z//PwAAAAD///////////////////8HAAAAAAAAAAD///////8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////H////////wEAAAAAAP////8A4P///wf//////wf///8//////w//PgAAAAAA/////////////////////////z//A/////8P/////w///////wD///////8PAAAAAAAAAAAAAAAAAAAAAAAAAP///////38A//8/AP8AAAAAAAAAAAAAAAAAAAAAAAAAP/3/////v5H//z8A//9/AP///38AAAAAAAAAAP//NwD//z8A////AwAAAAAAAAAA/////////8AAAAAAAAAAAG/w7/7//z8AAAAAAP///x////8fAAAAAP/+//8fAAAA////////PwD//z8A//8HAP//AwAAAAAAAAAAAAAAAAD///////////8BAAAAAAAA////////BwD///////8HAP//////AP8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////H4AA//8/AAAAAAAAAAAAAAAAAAAAAAAAAP//fwD//////////z8AAADA/wAA/P///////wEAAP///wH/A////////8f/cAD/////RwD//////////x4A/xcAAAAA///7////n0AAAAAAAAAAAH+9/7//Af////////8B/wPvn/n///3t458ZgeAPAAAAAAAAAAAAAAAAAAAAAAAAAP//////////uwf/gwAAAAD//////////7MA/wMAAAAAAAAAAAAAAAAAAAAAAAAAAP///////z9/AAAAPwAAAAD/////////fxEA/wMAAAAA////////PwH/AwAAAAAAAP///+f/B/8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////////wEAAAAAAAAAAAAAAAD///////////8DAIAAAAAAAAAAAAAAAAAAAAAAAAAAAP/8///////8GgAAAP///////+d/AAD///////////8gAAAAAP////////8B//3/////f38BAP8DAAD8/////P///n8AAAAAAAAAAAB/+/////9/tMsA/wO//f///397Af8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//38A/////////////////////////wMAAAAAAAAAAAAAAAD/////////////////fwAA////////////////////////////////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////////38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////////8B////f/8DAAAAAAAAAAAAAAAA////PwAA////////AAAPAP8D+P//4P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////////AAAAAAAAAAAAAAAAAAAAAP///////////4f/////////gP//AAAAAAAAAAALAAAA/////////////////////////////////////////wD///////////////////////////////////////8HAP///38AAAAAAAAHAPAA/////////////////////////////////////////////////////////////////w//////////////////B/8f/wH/QwAAAAAAAAAAAAAAAP/////////////f///////////fZN7/6+//////////v+ff3////3tf/P3//////////////////////////////////////////////////////z/////9///3////9///3////9///3////9//////f////3///fP////////f///+dsHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//////x+AP/9DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//////D/8D////////////////////////////////HwAAAAAAAAD//////////48I/wMAAAAAAAAAAAAAAAAAAAAAAAAAAO////+W/vcKhOqWqpb3917/+/8P7vv/DwAAAAAAAAAAAAAAAAAA////A////wP///8DAAAAAAAAAAAAAAAAAAAgAAAACQAAAAoAAAANAAAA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ADgAAAAAEAAAAHAAAAAAAAAAAAAAAAAAAAAwAAD+fy8AAP8D/38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADjEAAAAAAAAAAAAAAAAAAAAAAADE/////wAAAMAAAAAAAAAAAAEA4J8AAAAAfz//fwAAAAAAAAAAAAAAAAAAEAAQAAD8////HwAAAAAADAAAAAAAAEAADPAAAAAAAACA+AAAAAAAAADAAAAAAAAAAAD/AP///yGQAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP////9/AOD7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAACgA+AA4ADgAGCA+P////z//////3/f//F//38AAP////8AAP////8BAHsD0MGvQgAMH7z//wAAAAAADv///////////////////////38AAAD/BwAA/////////////z8AAAAAAAD8/////////////////////8////8//////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADghwP+AAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAD//////3//////AAAAAAAA////+/////////////8PAP//////////////////////////////////PwAAAP8PHv///wH8weAAAAAAAAAAAAAAAB4BAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAD/////DwAAAP///3//////////////////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//////////8AAAAAAAAAAAAAAAAAAAAAAAD///////9/AAAAAAAAwADgAAAAAAAAAAAAAACAD3AAAAAAAAAAAAAAAAAAAP8A//9/AAMAAAAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAAABAAAAAAA//AwAAAAAAAPAAAAAAAAAAAAAQwAAA//8DFwAAAAAA+AAAAAAIgAAAAAAAAAAAAAAIAP8/AMAAAAAAAAAAAAAAAAAAAADwAACAAwAAAAAAAACAAgAAwAAAQwAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAADgAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAIAAAAAAAAAAAAAAAAAAAAA/P8DAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAw////A/////////f/fw8AAAAAAAAAAAAAAAAAAAAAAID+/wD8AQAA+AEAAPg/AAAAAAAAAAAAAAAAAAAAf38AMIf//////4//AAAAAAAA4P//f/8PAQAAAAAA//////8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///w8AAAAADwAAAAAAAAAAAAAAAAAAgAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/AACA/wAAAACA/wAAAAAAAAAAAPgAAMCPAAAAgAAAAAAAAAAAAAAAAAAAADD///z//////wAAAAAAAACH/wH/AQAAAOAAAADgAAAAAAABAABg+H8AAAAAAAAAAP4AAAD/AAAA/wAAAB4A/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAAAAAAAAAP///38AAAAAAAAAAAAAAAAAAAAAAAAA4H8AAADA//8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMA//P8/AACAAwAAAAAAAP4DIAAAAAAAAAAAAAAAABgADwAAAAAAOAAAAAAAAAAAAOE/AOj+/x8AAAAAAAAAYD8AAAAAAAAAAAAAAAAAAgAAAAAAAAAGAAAAAAAAAAAAGAAgAADAHx8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARPgAaAAAAAAAAAAAAAAAAEwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA////AAAAAAAAAAAAAAAAgA4AAAD/HwAAAAAAAAAAwAAAAAAAAAAAAAAAAAAACAD8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAD8BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAAAAAAAABiA/wAAAAAAAAAAAADfBwAAAAAAAAAAAAAAAAAAAAAAAIA+AAD8/x8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADQAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////////A4AAAAAAAAAAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAD//zAAAPgDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsA8AAAAAAAAAAAAAAP///////////////////////////////////////z8A/////3/+//////////////////////////////8BAAD//////////z8AAAAAAAAAAAAAAAAAAAAAAAAA//8PAP////////////9/AP///wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAACAAAAAgAACAAAAAgAACAAAAAgAAAAAIAAAACAAAIAAAAAAAAAP//////////////////////DwD4/v8AAAAAAAAAAAAAAAAAAAAAfwAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/fwAAAAAAAAAAAAAAAABwBwDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/////////HwAAAAAAAAAAAP7///////8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwD//////w////////////////8PAP9//v/+//7///8/AP8f/////wAAAPwAAAAcAAAA/P///x8AAAAAAADA////BwD//////w//AQMAPwAAAAAAAAAAAAAAAAAAAAAAAAD//////////////////////////////////z8A/x//B///////////////////DwD//////////////wH/DwAA/w//////////AP8D//////8A////PwAAAAAAAAAAAAD/7////////////////3v8/////+fH////5/////////////////////8PAP8/DwcHAD8AAAAAAAAAAAAAAAAAEAAAABEAAAASAAAAEwAAAAAAAAAWAAAAAAAAABcAAAAAIAAAAAAAAAUAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABkAAAAaAAAAlDsAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAD//////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANg5AAAAAAAAACoQc291cmNlTWFwcGluZ1VSTBh3ZWItdHJlZS1zaXR0ZXIud2FzbS5tYXA=";var nA=typeof document<"u"?document.currentScript:null,HA=nA?.dataset.base??(nA?.src?new URL(".",nA.src).href:globalThis.location?.href??""),oA=null;function qA(){return oA??=AA.init({wasmBinary:Uint8Array.from(atob(YA),(A)=>A.charCodeAt(0)),locateFile:(A)=>A}).catch((A)=>{throw oA=null,A}),oA}var aA=(A)=>A.replace(/[&<>"]/g,(n)=>`&${{"&":"amp","<":"lt",">":"gt",'"':"quot"}[n]};`),xA=new Map;function vA(A){let n=xA.get(A);if(n===void 0){let I=A.split(".");n=I.map((e,C)=>`hl-${I.slice(0,C+1).join("-")}`).join(" "),xA.set(A,n)}return n}function tn(A){switch(A){case"comment":case"comment.documentation":return"c";case"punctuation.bracket":case"punctuation.special":case"punctuation.delimiter":return"p";case"string":case"string.special":case"string.special.path":case"string.special.symbol":case"character":case"string.regexp":return"s";case"string.escape":return"es";case"variable":case"variable.parameter":case"variable.builtin":case"variable.member":return"v";case"operator":case"tag.delimiter":return"o";case"function":case"function.builtin":case"function.call":case"function.method.call":case"function.method":case"function.macro":return"f";case"keyword":case"keyword.conditional":case"keyword.repeat":case"keyword.directive":case"keyword.modifier":case"keyword.return":case"keyword.operator":case"keyword.type":case"keyword.function":case"keyword.import":case"keyword.conditional.ternary":case"keyword.coroutine":case"keyword.exception":return"k";case"label":return"l";case"type":case"type.builtin":return"t";case"constant":case"constant.builtin":case"constant.macro":case"boolean":return"co";case"property":return"pr";case"number":return"n";case"attribute":case"tag.attribute":return"at";case"tag":return"tg";case"module":return"ns";case"constructor":return"cr"}}function Qn(A){A.sort((e,C)=>e.start-C.start||C.end-e.end);let n=[],I=[];for(let{start:e,end:C,name:t}of A){while(I.length&&I[I.length-1]<=e)I.pop();let B=I.length?I[I.length-1]:1/0,E=Math.min(C,B);if(E<=e)continue;n.push({start:e,end:E,name:t}),I.push(E)}return n}var jA=new Map,TA=4,rA=new Map;function Bn(A){if(!A)return null;if(rA.has(A))return rA.get(A);let n=v[A]?A:null,I=A.toLowerCase();for(let[e,C]of Object.entries(v)){if(n)break;if(C.injectionRegex&&new RegExp(C.injectionRegex).test(I))n=e}return n??=lA(I),rA.set(A,n),n}var En=(A)=>({startIndex:A.startIndex,endIndex:A.endIndex,startPosition:A.startPosition,endPosition:A.endPosition});function on(A,n){let I=En(A);if(n||A.childCount===0)return[I];let e=[],C=I;for(let t of A.children){if(t.startIndex>C.startIndex)e.push({startIndex:C.startIndex,startPosition:C.startPosition,endIndex:t.startIndex,endPosition:t.startPosition});C={startIndex:t.endIndex,startPosition:t.endPosition}}if(I.endIndex>C.startIndex)e.push({startIndex:C.startIndex,startPosition:C.startPosition,endIndex:I.endIndex,endPosition:I.endPosition});return e}function an(A,n){if(!n)return A;let[I,e,C,t]=n;if(I||C)return A;return{startIndex:A.startIndex+e,endIndex:A.endIndex+t,startPosition:{...A.startPosition,column:A.startPosition.column+e},endPosition:{...A.endPosition,column:A.endPosition.column+t}}}class PA{#A;#n=new Map;#I;constructor(A,n,I){this.name=A,this.title=I.title,this.scope=I.scope,this.fileTypes=I.fileTypes,this.language=n,this.#A=new AA,this.#A.setLanguage(n),this.#I=I}query(A){if(!this.#n.has(A)){let n=this.#I.queries[A];this.#n.set(A,n?new EA(this.language,n):null)}return this.#n.get(A)}parse(A,n,I){return this.#A.parse(A,n??null,I)}injections(A){let n=this.query("injections");if(!n)return[];let I=[],e=new Map;for(let C of n.matches(A.rootNode)){let t=C.setProperties??{},B=t["injection.language"],E=[];for(let{name:c,node:y}of C.captures)if(c==="injection.language")B=y.text;else if(c==="injection.content")E.push(y);let o=Bn(B);if(!o||!E.length)continue;let s=n.predicates[C.patternIndex]?.find((c)=>c.operator==="offset!"&&c.operands[0]?.name==="injection.content")?.operands.slice(1).map((c)=>Number(c.value)),d="injection.include-children"in t,l=E.flatMap((c)=>on(c,d)).map((c)=>an(c,s)).filter((c)=>c.endIndex>c.startIndex);if(!l.length)continue;if("injection.combined"in t){let c=`${C.patternIndex}:${o}`;if(e.has(c))e.get(c).ranges.push(...l);else{let y={language:o,ranges:l};e.set(c,y),I.push(y)}}else I.push({language:o,ranges:l})}for(let C of e.values())C.ranges.sort((t,B)=>t.startIndex-B.startIndex);return I}async loadInjections(A,n,I=0){if(I>=TA||!this.#I.queries.injections)return this;let e=!n;n??=this.parse(A);try{let C=this.injections(n),t=await Promise.all(C.map((B)=>IA(B.language).catch(()=>null)));for(let[B,E]of t.entries()){if(!E)continue;let o=E.parse(A,null,{includedRanges:C[B].ranges});try{await E.loadInjections(A,o,I+1)}finally{o.delete()}}}finally{if(e)n.delete()}return this}highlights(A,n){return Qn(this.#g(A,n,0))}#g(A,n,I){let e=this.query("highlights"),C=!n;n??=this.parse(A);try{let t=new Map;for(let{name:E,node:o,patternIndex:s}of e?.captures(n.rootNode)??[]){if(E.startsWith("_"))continue;let{startIndex:d,endIndex:l}=o;if(d===l)continue;let c=d*4294967296+l,y=t.get(c);if(!y||s>=y.patternIndex)t.set(c,{start:d,end:l,name:E,patternIndex:s})}let B=[...t.values()];if(I<TA)for(let{language:E,ranges:o}of this.injections(n)){let s=jA.get(E);if(!s)continue;let d=s.parse(A,null,{includedRanges:o});B=B.filter((l)=>!o.some((c)=>l.start>=c.startIndex&&l.end<=c.endIndex&&l.end-l.start<c.endIndex-c.startIndex));try{B.push(...s.#g(A,d,I+1))}finally{d.delete()}}return B}finally{if(C)n.delete()}}highlightHTML(A){let n="",I=0,e=[],C=(t)=>{while(e.length&&e[e.length-1]<=t){let B=e.pop();n+=aA(A.slice(I,B))+"</span>",I=B}};for(let{start:t,end:B,name:E}of this.highlights(A))C(t),n+=aA(A.slice(I,t))+`<span class="${vA(E)}">`,I=t,e.push(B);return C(1/0),n+aA(A.slice(I))}}var sA=new Map;function IA(A){let n=v[A];if(!n)return Promise.reject(Error(`forest: unknown language "${A}"`));let I=sA.get(A);if(!I)I=(async()=>{await qA();let e=await fetch(new URL(n.wasm,VA.baseURL).href);if(!e.ok)throw Error(`forest: ${n.wasm}: HTTP ${e.status}`);let C=await z.load(new Uint8Array(await e.arrayBuffer())),t=new PA(A,C,n);return jA.set(A,t),t})(),I.catch(()=>sA.delete(A)),sA.set(A,I);return I}function lA(A){let n=String(A).split(/[\\/]/).pop(),I=n.split(".").pop();for(let e of[n,I])for(let[C,t]of Object.entries(v))if(t.fileTypes.includes(e))return C;return null}function OA(A){for(let n=A;n&&n.nodeType===1;n=n.parentElement){let I=n.dataset.lang??/\blang(?:uage)?-(\S+)/.exec(n.className)?.[1];if(I)return v[I]?I:lA(I)}return null}async function XA(A,n){let I=n??OA(A);if(!I)throw Error("forest: cannot tell the element's language");let e=await IA(I),C=A.textContent;return await e.loadInjections(C),A.innerHTML=e.highlightHTML(C),A.classList.add("forest"),A.dataset.highlighted=I,A}async function cA(A="pre code, code[data-lang], pre[data-lang]"){let n=[...document.querySelectorAll(A)].filter((I)=>!I.dataset.highlighted&&OA(I));return Promise.all(n.map((I)=>XA(I)))}var VA={version:"0.3.0",get baseURL(){return HA},set baseURL(A){HA=new URL(A,globalThis.location?.href).href},languages:Object.keys(v),init:qA,load:IA,languageForFile:lA,async highlight(A,n){let I=await IA(A);return await I.loadInjections(n),I.highlightHTML(n)},highlightElement:XA,highlightAll:cA,captureClass:vA,tagForCapture:tn,Parser:AA,Language:z,Query:EA};globalThis.Forest=VA;if(nA?.hasAttribute("data-auto"))if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>cA());else cA();})();

//# debugId=23D82AC2FDB9019364756E2164756E21
//# sourceMappingURL=forest.js.map
