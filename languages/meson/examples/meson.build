project('forest-demo', 'c',
  version : '0.2.0',
  license : 'MIT',
  meson_version : '>= 1.1',
  default_options : ['warning_level=3', 'c_std=c11'],
)

cc = meson.get_compiler('c')
conf = configuration_data()

# Probe the system once, then write config.h.
foreach header : ['unistd.h', 'sys/mman.h']
  conf.set10('HAVE_' + header.underscorify().to_upper(), cc.has_header(header))
endforeach

if cc.has_function('memfd_create', prefix : '#include <sys/mman.h>')
  conf.set('HAVE_MEMFD_CREATE', 1)
elif host_machine.system() == 'windows'
  conf.set('USE_WIN32', true)
else
  warning('falling back to tmpfile()')
endif

configure_file(output : 'config.h', configuration : conf)

deps = [dependency('zlib', required : get_option('zlib'))]
m_dep = cc.find_library('m', required : false)
if m_dep.found() and 'm' not in get_option('skip')
  deps += m_dep
endif

srcs = files('main.c', 'tree.c')
lib = static_library('forest', srcs,
  c_args : ['-DVERSION="@0@"'.format(meson.project_version())],
  dependencies : deps,
)

exe = executable('forest', 'main.c',
  link_with : lib,
  install : true,
)

banner = f'''
  @exe@ for @host_machine@
'''
summary({'zlib': deps[0].found(), 'debug': get_option('debug') ? 'yes' : 'no'})
test('smoke', exe, args : ['--version'])
