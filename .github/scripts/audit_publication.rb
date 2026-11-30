#!/usr/bin/env ruby
# Read-only publication metadata audit. Does not authorize releases.
require 'yaml'
require 'date'
require 'json'
root = File.expand_path(ARGV[0] || '.')
errors = []
warnings = []
def load_map(root, name)
  data = YAML.safe_load(File.read(File.join(root, '_data', "#{name}.yml")), permitted_classes: [Date, Time], aliases: false)
  abort "#{name}.yml must be a mapping" unless data.is_a?(Hash)
  data
end
def nonempty?(v)
  v.is_a?(String) && !v.strip.empty?
end
def asset?(root, value)
  nonempty?(value) && value.match?(%r{\A/assets/[a-zA-Z0-9_./-]+\z}) &&
    !value.split('/').include?('..') && File.file?(File.join(root, value.delete_prefix('/')))
end
novels = load_map(root, 'novels')
characters = load_map(root, 'characters')
novels.each do |id, n|
  unless n.is_a?(Hash) && id.is_a?(String) && id.match?(/\A[a-z0-9_-]+\z/)
    errors << "Invalid novel record: #{id}"
    next
  end
  %w[title cover blurb intro].each { |k| errors << "#{id}: missing #{k}" unless nonempty?(n[k]) }
  errors << "#{id}: tags must be a nonempty string array" unless n['tags'].is_a?(Array) && !n['tags'].empty? && n['tags'].all? { |t| nonempty?(t) }
  errors << "#{id}: cover missing or invalid" unless asset?(root, n['cover'])
  errors << "#{id}: missing landing page source" unless File.file?(File.join(root, 'novel', "#{id}.html"))
end
characters.each do |id, c|
  unless c.is_a?(Hash) && id.is_a?(String) && id.match?(/\A[a-z0-9_-]+\z/)
    errors << "Invalid character record: #{id}"
    next
  end
  %w[name glyph color].each { |k| errors << "#{id}: missing #{k}" unless nonempty?(c[k]) }
  # The existing site-author identity is not a fictional character.
  errors << "#{id}: unknown novel" unless novels.key?(c['novel']) || (id == 'mu' && c['novel'] == '')
  if c.key?('also')
    errors << "#{id}: invalid cross-novel references" unless c['also'].is_a?(Array) && c['also'].all? { |n| novels.key?(n) }
  end
  if nonempty?(c['avatar'])
    errors << "#{id}: invalid or missing avatar" unless asset?(root, "/assets/avatars/#{c['avatar']}")
  else
    warnings << "#{id}: uses glyph fallback, no custom avatar"
  end
end
ledger = File.readlines(File.join(root, '.github/release/authorized.txt'), chomp: true).map(&:strip).reject { |s| s.empty? || s.start_with?('#') }
counts = Hash.new { |h,k| h[k] = {'released'=>0, 'held'=>0} }
slugs = {}
chapter_keys = {}
Dir.glob(File.join(root, '_posts', '*')).select { |p| File.file?(p) }.sort.each do |p|
  slug = File.basename(p).sub(/\A\d{4}-\d{2}-\d{2}-/, '').sub(/\.[^.]+\z/, '')
  errors << "Duplicate source slug: #{slug}" if slugs.key?(slug)
  slugs[slug] = true
  m = File.read(p).match(/\A---\s*\n(.*?)\n---/m)
  next unless m
  fm = YAML.safe_load(m[1], permitted_classes: [Date, Time], aliases: false) || {}
  id = fm['novel']
  held = fm['published'] == false
  counts[id][held ? 'held' : 'released'] += 1
  next if held
  errors << "#{slug}: unknown novel #{id}" unless novels.key?(id)
  # Repeated numbers can be intentional (multiple perspectives); report, never auto-renumber.
  key = [id, fm['chapter'], fm['character']]
  if chapter_keys.key?(key)
    warnings << "#{id}: repeated chapter/character #{fm['chapter']} (#{chapter_keys[key]}, #{slug})"
  else
    chapter_keys[key] = slug
  end
end
puts 'Publication metadata audit (read-only; not release authorization)'
novels.each_key { |id| puts "#{id}: #{counts[id]['released']} public / #{counts[id]['held']} held" }
puts "Novels: #{novels.size}; characters: #{characters.size}; authorization entries: #{ledger.size}"
warnings.each { |w| puts "NOTICE #{w}" }
errors.each { |e| warn "FAIL #{e}" }
puts "Audit: #{errors.size} errors, #{warnings.size} notices"
exit(errors.empty? ? 0 : 1)
