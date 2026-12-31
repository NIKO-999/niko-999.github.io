#!/usr/bin/env ruby
# Adds FUEL2's widget extension to the Xcode project that `cap add ios` just
# made, wires the App Group into both targets, and embeds the extension in the
# app, and puts a privacy manifest in each. Lift's own script with the Watch
# and Health taken out.
# Run from fuel2-ios/ with: BUNDLE_ID=... TEAM_ID=... BUILD_NUMBER=... ruby native/add-widgets.rb
require 'xcodeproj'
require 'fileutils'
require_relative '../../ios-wrapper/native/scene'

bundle  = ENV.fetch('BUNDLE_ID')
team    = ENV.fetch('TEAM_ID')
build   = ENV.fetch('BUILD_NUMBER', '1')
version = ENV.fetch('MARKETING_VERSION', '1.0')
group   = "group.#{bundle}"
root    = File.expand_path('..', __dir__)
ios     = File.join(root, 'ios', 'App')
name    = 'FuelWidgets'

# the sources go inside the Xcode project folder
dest = File.join(ios, name)
FileUtils.rm_rf(dest)
FileUtils.cp_r(File.join(root, 'native', name), dest)

# THE SOLVAS LOOK: its drawings, its palettes and its face. One copy, in ios-wrapper/native/Solvas, handed to every target that draws it, so the two apps cannot drift apart.
solvas = File.join(root, '..', 'ios-wrapper', 'native', 'Solvas')
sfiles = Dir[File.join(solvas, '*.{swift,ttf}')].sort + [File.join(solvas, 'Lexend-OFL.txt')]
abort 'the Solvas drawings or fonts are missing' unless sfiles.count { |f| f.end_with?('.swift') } == 3 && sfiles.count { |f| f.end_with?('.ttf') } == 3
sfiles.each { |f| FileUtils.cp(f, dest) }

entitlements = <<~PLIST
  <?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0"><dict>
    <key>com.apple.security.application-groups</key>
    <array><string>#{group}</string></array>
  </dict></plist>
PLIST
File.write(File.join(dest, "#{name}.entitlements"), entitlements)
File.write(File.join(ios, 'App', 'App.entitlements'), entitlements)

proj = Xcodeproj::Project.open(File.join(ios, 'App.xcodeproj'))
app = proj.targets.find { |t| t.name == 'App' } or abort 'no App target'
ready_for_xcode_27(proj, app, ios)

ext = proj.new_target(:app_extension, name, :ios, '16.2', nil, :swift)
grp = proj.main_group.new_group(name, name)
Dir[File.join(dest, '*.swift')].sort.each { |f| ext.add_file_references([grp.new_reference(File.basename(f))]) }
grp.new_reference('Info.plist')
grp.new_reference("#{name}.entitlements")
Dir[File.join(dest, '*.ttf')].sort.push(File.join(dest, 'Lexend-OFL.txt')).each { |f| ext.resources_build_phase.add_file_reference(grp.new_reference(File.basename(f)), true) }
# the extension's privacy manifest is a resource of the extension, or Apple
# reads the binary's UserDefaults call as undeclared
pv = grp.new_reference('PrivacyInfo.xcprivacy'); pv.last_known_file_type = 'text.xml'
ext.resources_build_phase.add_file_reference(pv, true)

ext.build_configurations.each do |c|
  s = c.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = "#{bundle}.widgets"
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = "#{name}/Info.plist"
  s['CODE_SIGN_ENTITLEMENTS'] = "#{name}/#{name}.entitlements"
  s['SWIFT_VERSION'] = '5.0'
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.2'
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['DEVELOPMENT_TEAM'] = team
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['MARKETING_VERSION'] = version
  s['CURRENT_PROJECT_VERSION'] = build
  s['SKIP_INSTALL'] = 'YES'
  s['GENERATE_INFOPLIST_FILE'] = 'NO'
  s['LD_RUNPATH_SEARCH_PATHS'] = '$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks'
end

grp_app = proj.main_group.find_subpath('App', false) || proj.main_group
grp_app.new_reference('App.entitlements') rescue nil
# the app's privacy manifest: Capacitor's template has none, so it is copied
# in beside Info.plist and put in the App target's Copy Bundle Resources
FileUtils.cp(File.join(root, 'native', 'App', 'PrivacyInfo.xcprivacy'), File.join(ios, 'App', 'PrivacyInfo.xcprivacy'))
unless app.resources_build_phase.files_references.any? { |r| r && r.path.to_s.end_with?('PrivacyInfo.xcprivacy') }
  pa = grp_app.new_reference('PrivacyInfo.xcprivacy'); pa.last_known_file_type = 'text.xml'
  app.resources_build_phase.add_file_reference(pa, true)
end
app.build_configurations.each do |c|
  c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements'
  c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
end

# the other app icons, the eight Solva has with Fuel's flame on them (FU_ICO in fuel2/index.html, drawn by tools/make-icons.js colours fuel2). Xcode writes them into the Info.plist itself once they are named here.
alts = Dir[File.join(root, 'assets', 'icons', 'AppIcon-*.png')].sort.map do |f|
  n = File.basename(f, '.png')
  set = File.join(ios, 'App', 'Assets.xcassets', "#{n}.appiconset")
  FileUtils.mkdir_p(set)
  FileUtils.cp(f, File.join(set, 'icon.png'))
  File.write(File.join(set, 'Contents.json'), '{"images":[{"filename":"icon.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}')
  n
end
abort 'no colour icons found' if alts.empty?
app.build_configurations.each { |c| c.build_settings['ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES'] = alts.join(' ') }

# embed the extension in the app and make the app depend on it
embed = app.new_copy_files_build_phase('Embed Foundation Extensions')
embed.symbol_dst_subfolder_spec = :plug_ins
bf = embed.add_file_reference(ext.product_reference, true)
bf.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
app.add_dependency(ext)

proj.save
puts "widgets added: #{bundle}.widgets, group #{group}"
