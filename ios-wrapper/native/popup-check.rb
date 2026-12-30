# Adds the test that presses the buttons (native/PopUps) to the project `cap add ios` just made, and the permission Continue with Apple needs. Only for the simulated iPhone: run by popup-check.sh, and nothing in it goes into the app people get.
require 'xcodeproj'
require 'fileutils'
require_relative 'scene'
ios = File.expand_path('../ios/App', __dir__)
FileUtils.rm_rf(File.join(ios, 'PopUps')); FileUtils.cp_r(File.join(__dir__, 'PopUps'), File.join(ios, 'PopUps'))
File.write(File.join(ios, 'App', 'App.entitlements'), <<~PLIST)
  <?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0"><dict><key>com.apple.developer.applesignin</key><array><string>Default</string></array><key>com.apple.developer.healthkit</key><true/><key>com.apple.developer.healthkit.access</key><array/></dict></plist>
PLIST
proj = Xcodeproj::Project.open(File.join(ios, 'App.xcodeproj'))
app = proj.targets.find { |t| t.name == 'App' } or abort 'no App target'
start_with_a_scene(proj, app, ios)
t = proj.new_target(:ui_test_bundle, 'PopUps', :ios, '16.0', nil, :swift)
t.add_file_references([proj.main_group.new_group('PopUps', 'PopUps').new_reference('PopUps.swift')])
t.add_dependency(app)
sign = { 'CODE_SIGN_STYLE' => 'Manual', 'CODE_SIGN_IDENTITY' => '-', 'CODE_SIGN_IDENTITY[sdk=iphoneos*]' => '-', 'DEVELOPMENT_TEAM' => '' }
app.build_configurations.each { |c| c.build_settings.merge!(sign.merge('CODE_SIGN_ENTITLEMENTS' => 'App/App.entitlements', 'IPHONEOS_DEPLOYMENT_TARGET' => '15.0')) }
t.build_configurations.each do |c|
  c.build_settings.merge!(sign.merge('PRODUCT_BUNDLE_IDENTIFIER' => 'solva.popups.tests', 'PRODUCT_NAME' => '$(TARGET_NAME)', 'TEST_TARGET_NAME' => 'App', 'SWIFT_VERSION' => '5.0', 'GENERATE_INFOPLIST_FILE' => 'YES', 'TARGETED_DEVICE_FAMILY' => '1'))
end
proj.save
s = Xcodeproj::XCScheme.new
s.add_build_target(app); s.add_test_target(t); s.set_launch_target(app)
s.save_as(File.join(ios, 'App.xcodeproj'), 'PopUps', true)
