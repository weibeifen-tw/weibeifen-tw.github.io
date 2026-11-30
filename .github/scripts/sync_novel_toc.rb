#!/usr/bin/env ruby
# GitHub Pages compatible: generate checked-in Liquid stubs, not build-time plugins.
require 'yaml'
require 'date'
require 'fileutils'
mode = ARGV.shift
abort 'Usage: ruby .github/scripts/sync_novel_toc.rb --check|--write [ROOT]' unless %w[--check --write].include?(mode)
root = File.expand_path(ARGV.shift || '.')
novels = YAML.safe_load(File.read(File.join(root, '_data/novels.yml')), permitted_classes: [Date, Time], aliases: false)
abort 'novels.yml must be a mapping' unless novels.is_a?(Hash)
dir = File.join(root, 'assets/toc')
errors = []
novels.each_key do |id|
  abort "Invalid novel ID: #{id.inspect}" unless id.is_a?(String) && id.match?(/\A[a-z0-9_-]+\z/)
  path = File.join(dir, "#{id}.json")
  expected = "---\nlayout: null\nnovel: #{id}\n---\n{% include novel-toc-json.html %}\n"
  next if File.file?(path) && File.read(path) == expected
  if File.exist?(path)
    errors << "Unexpected existing stub: #{id}; review manually"
  elsif mode == '--write'
    FileUtils.mkdir_p(dir)
    File.write(path, expected)
    puts "Created #{id}.json"
  else
    errors << "Missing stub: #{id}; run sync_novel_toc.rb --write"
  end
end
Dir.glob(File.join(dir, '*.json')).each do |path|
  id = File.basename(path, '.json')
  errors << "Orphan stub: #{id}; review manually (not deleted)" unless novels.key?(id)
end
abort errors.join("\n") unless errors.empty?
puts "TOC stubs verified: #{novels.size}"
