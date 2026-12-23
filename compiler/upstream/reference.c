// Does the same as `probe.blood`, with upstream's runtime. `compare.py` compares the two.
//
//   reference LIBRARY LANGUAGE FILE...

#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>
#include <tree_sitter/api.h>

static char *read_file(const char *path, uint32_t *length) {
  FILE *f = fopen(path, "rb");
  *length = 0;
  if (!f) return NULL;
  size_t capacity = 1 << 16, n;
  char *data = malloc(capacity);
  while ((n = fread(data + *length, 1, capacity - *length, f)) > 0) {
    *length += n;
    if (*length == capacity) data = realloc(data, capacity *= 2);
  }
  fclose(f);
  data = realloc(data, *length + 1);
  data[*length] = 0;
  return data;
}

static void show_place(TSNode n) {
  if (ts_node_is_null(n)) { printf(" -"); return; }
  printf(" %s@%u-%u", ts_node_type(n), ts_node_start_byte(n), ts_node_end_byte(n));
}

// All named nodes, and what the other nodes around each one are.
static void show_nodes(TSTree *tree) {
  const TSLanguage *l = ts_tree_language(tree);
  TSTreeCursor c = ts_tree_cursor_new(ts_tree_root_node(tree));
  uint32_t depth = 0;
  for (;;) {
    TSNode n = ts_tree_cursor_current_node(&c);
    const char *field = ts_tree_cursor_current_field_name(&c);
    TSPoint a = ts_node_start_point(n), b = ts_node_end_point(n);
    printf("%u %u %s %s %u:%u-%u:%u %u/%u/%u%s%s%s |", ts_tree_cursor_current_descendant_index(&c), depth, field ? field : "-", ts_node_type(n), a.row, a.column, b.row, b.column,
      ts_node_child_count(n), ts_node_named_child_count(n), ts_node_descendant_count(n),
      ts_node_is_extra(n) ? " extra" : "", ts_node_is_missing(n) ? " missing" : "", ts_node_has_error(n) ? " error" : "");
    show_place(ts_node_parent(n));
    show_place(ts_node_next_sibling(n));
    show_place(ts_node_prev_sibling(n));
    show_place(ts_node_next_named_sibling(n));
    show_place(ts_node_prev_named_sibling(n));
    show_place(ts_node_named_child(n, 1));
    show_place(ts_node_descendant_for_byte_range(ts_tree_root_node(tree), ts_node_start_byte(n), ts_node_end_byte(n)));
    for (uint32_t i = 1; i <= ts_language_field_count(l); i++) {
      TSNode child = ts_node_child_by_field_id(n, i);
      if (ts_node_is_null(child)) continue;
      printf(" %s=", ts_language_field_name_for_id(l, i));
      show_place(child);
    }
    TSTreeCursor other = ts_tree_cursor_copy(&c);
    printf(" |");
    if (ts_tree_cursor_goto_last_child(&other)) {
      show_place(ts_tree_cursor_current_node(&other));
      printf(" %u", ts_tree_cursor_current_descendant_index(&other));
    }
    // Upstream loses count of aliases when it goes back over extras.
    ts_tree_cursor_reset_to(&other, &c);
    if (!ts_node_is_extra(n) && ts_tree_cursor_goto_previous_sibling(&other)) printf(" < %u", ts_node_start_byte(ts_tree_cursor_current_node(&other)));
    ts_tree_cursor_delete(&other);
    printf("\n");
    if (ts_tree_cursor_goto_first_child(&c)) { depth++; continue; }
    while (!ts_tree_cursor_goto_next_sibling(&c)) {
      if (!ts_tree_cursor_goto_parent(&c)) { ts_tree_cursor_delete(&c); return; }
      depth--;
    }
  }
}

static void show_tree(TSTree *tree) {
  char *s = ts_node_string(ts_tree_root_node(tree));
  printf("%s\n", s);
  free(s);
}

static void show_matches(TSQueryCursor *c, TSQuery *q, TSTree *tree) {
  TSQueryMatch m;
  uint32_t n;
  ts_query_cursor_exec(c, q, ts_tree_root_node(tree));
  while (ts_query_cursor_next_match(c, &m)) {
    printf("match %u %u:", m.id, m.pattern_index);
    for (uint16_t i = 0; i < m.capture_count; i++) {
      printf(" @%s", ts_query_capture_name_for_id(q, m.captures[i].index, &n));
      show_place(m.captures[i].node);
    }
    printf("\n");
  }
  printf("limit %d\n", ts_query_cursor_did_exceed_match_limit(c));
}

static void show_captures(TSQueryCursor *c, TSQuery *q, TSTree *tree) {
  TSQueryMatch m;
  uint32_t k, n;
  ts_query_cursor_exec(c, q, ts_tree_root_node(tree));
  while (ts_query_cursor_next_capture(c, &m, &k)) {
    printf("capture %u %u @%s", m.id, m.pattern_index, ts_query_capture_name_for_id(q, m.captures[k].index, &n));
    show_place(m.captures[k].node);
    printf("\n");
  }
  printf("limit %d\n", ts_query_cursor_did_exceed_match_limit(c));
}

static void show_query(const TSLanguage *l, TSTree *tree, const char *text, uint32_t length) {
  uint32_t at;
  TSQueryError error;
  TSQuery *q = ts_query_new(l, text, length, &at, &error);
  if (!q) { printf("query error %d at %u\n", error, at); return; }
  uint32_t captures = ts_query_capture_count(q);
  for (uint32_t i = 0; i < ts_query_pattern_count(q); i++) {
    printf("pattern %u: %u-%u %d %d %d", i, ts_query_start_byte_for_pattern(q, i), ts_query_end_byte_for_pattern(q, i),
      ts_query_is_pattern_rooted(q, i), ts_query_is_pattern_non_local(q, i),
      ts_query_is_pattern_guaranteed_at_step(q, (ts_query_start_byte_for_pattern(q, i) + ts_query_end_byte_for_pattern(q, i)) / 2));
    for (uint32_t k = 0; k < captures; k++) printf(" %d", ts_query_capture_quantifier_for_id(q, i, k));
    printf("\n");
  }
  uint32_t end = ts_node_end_byte(ts_tree_root_node(tree));
  // A used cursor would keep more lists than the limit allows.
  #define WITH(set, show) { TSQueryCursor *c = ts_query_cursor_new(); set; show(c, q, tree); ts_query_cursor_delete(c); }
  WITH(, show_matches);
  WITH(, show_captures);
  WITH(ts_query_cursor_set_byte_range(c, end / 3, end / 2 + 1), show_matches);
  WITH(ts_query_cursor_set_byte_range(c, end / 3, end / 2 + 1), show_captures);
  WITH(ts_query_cursor_set_match_limit(c, 3), show_matches);
  WITH(ts_query_cursor_set_match_limit(c, 3), show_captures);
  WITH(ts_query_cursor_set_max_start_depth(c, 2), show_matches);
  WITH(ts_query_cursor_set_containing_byte_range(c, end / 4, end), show_matches);
  ts_query_delete(q);
}

int main(int argc, char **argv) {
  if (argc < 4) return 2;
  void *library = dlopen(argv[1], RTLD_NOW);
  if (!library) { fprintf(stderr, "%s\n", dlerror()); return 1; }
  char name[256];
  snprintf(name, sizeof name, "tree_sitter_%s", argv[2]);
  const TSLanguage *(*language)(void) = (const TSLanguage *(*)(void))dlsym(library, name);
  TSParser *parser = ts_parser_new();
  if (!language || !ts_parser_set_language(parser, language())) return 1;

  for (int i = 3; i < argc; i++) {
    // Some queries make upstream loop forever.
    fflush(stdout);
    pid_t child = fork();
    if (child != 0) {
      int status;
      waitpid(child, &status, 0);
      if (status != 0) printf("\n== %s\nfailed %d\n", argv[i], status);
      continue;
    }
    alarm(2);
    char path[4096];
    uint32_t length, query_length;
    char *text = read_file(argv[i], &length);
    if (!text) return 1;
    TSTree *tree = ts_parser_parse_string(parser, NULL, text, length);
    printf("== %s\n", argv[i]);
    show_tree(tree);

    show_nodes(tree);
    snprintf(path, sizeof path, "%s.query", argv[i]);
    char *query = read_file(path, &query_length);
    if (query) show_query(language(), tree, query, query_length);
    free(query);
    fflush(stdout);
    _exit(0);
  }
  return 0;
}
