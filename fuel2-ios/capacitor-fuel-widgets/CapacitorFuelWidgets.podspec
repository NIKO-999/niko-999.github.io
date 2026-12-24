require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))
Pod::Spec.new do |s|
  s.name = 'CapacitorFuelWidgets'
  s.version = package['version']
  s.summary = package['description']
  s.license = 'MIT'
  s.homepage = 'https://github.com/NIKO-999/niko-999.github.io'
  s.author = 'FUEL2'
  s.source = { :git => 'https://github.com/NIKO-999/niko-999.github.io.git', :tag => s.version.to_s }
  s.source_files = 'ios/Sources/FuelWidgetsPlugin/**/*.{swift,h,m}'
  s.ios.deployment_target = '14.0'
  s.dependency 'Capacitor'
  s.frameworks = 'Vision', 'UIKit', 'Speech'
  s.swift_version = '5.1'
end
