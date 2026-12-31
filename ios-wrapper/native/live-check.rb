# Run after add-widgets.rb: leaves the Watch out, adds the test that locks the phone (native/LiveCheck), and signs nothing. Only for the simulated iPhone: run by live-check.sh.
require 'xcodeproj'
require 'fileutils'
ios = File.expand_path('../ios/App', __dir__)
FileUtils.rm_rf(File.join(ios, 'LiveCheck')); FileUtils.cp_r(File.join(__dir__, 'LiveCheck'), File.join(ios, 'LiveCheck'))
proj = Xcodeproj::Project.open(File.join(ios, 'App.xcodeproj'))
app = proj.targets.find { |t| t.name == 'App' }; watch = proj.targets.find { |t| t.name == 'LiftWatch' }
app.dependencies.select { |d| d.target == watch }.each(&:remove_from_project)
app.copy_files_build_phases.select { |p| p.name == 'Embed Watch Content' }.each(&:remove_from_project)
watch.remove_from_project
t = proj.new_target(:ui_test_bundle, 'LiveCheck', :ios, '16.2', nil, :swift)
t.add_file_references([proj.main_group.new_group('LiveCheck', 'LiveCheck').new_reference('LiveCheck.swift')]); t.add_dependency(app)
sign = { 'CODE_SIGN_STYLE' => 'Manual', 'CODE_SIGN_IDENTITY' => '-', 'CODE_SIGN_IDENTITY[sdk=iphoneos*]' => '-', 'DEVELOPMENT_TEAM' => '' }
proj.targets.each { |x| x.build_configurations.each { |c| c.build_settings.merge!(sign); c.build_settings.delete('PROVISIONING_PROFILE_SPECIFIER') } }
# the App Group is the one permission kept: it is how the app hands the widgets anything
ent = File.join(ios, 'LiveCheck', 'group.entitlements'); File.write(ent, '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>com.apple.security.application-groups</key><array><string>group.solva.live</string></array></dict></plist>')
app.build_configurations.each { |c| c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'LiveCheck/group.entitlements'; c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '16.2' }
proj.targets.find { |x| x.name == 'LiftWidgets' }.build_configurations.each { |c| c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'LiveCheck/group.entitlements' }
t.build_configurations.each { |c| c.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER' => 'solva.live.tests', 'PRODUCT_NAME' => '$(TARGET_NAME)', 'TEST_TARGET_NAME' => 'App', 'SWIFT_VERSION' => '5.0', 'GENERATE_INFOPLIST_FILE' => 'YES', 'TARGETED_DEVICE_FAMILY' => '1') }
proj.save
s = Xcodeproj::XCScheme.new
s.add_build_target(app); s.add_test_target(t); s.set_launch_target(app)
s.save_as(File.join(ios, 'App.xcodeproj'), 'LiveCheck', true)
