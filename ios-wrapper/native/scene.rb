# What Xcode 27 asks of the project `cap add ios` just made: the way an app has to start up (Scene/SceneDelegate.swift says why), a page that is told where the clock and the home bar are (Scene/EdgeBridge.swift), and nothing in it for an iPhone older than iOS 15. Both apps use this one: Solva's and Solva Food's add-widgets.rb, and the simulated iPhone's popup-check.rb.
require 'xcodeproj'
require 'fileutils'

OLDEST = '15.0'

# BEFORE ANYTHING OF OURS IS READ, Capacitor's own script stops the page twice to ask the app whether its cookies and its web requests are switched on, and the page can do nothing until it is answered. Neither is used in either app, so the answer is always no. On a slow
# simulated iPhone with Xcode 27 one of those questions was never answered, and the app stayed black (one opening in thirty). So the page is told no and does not ask.
def no_questions_first(top)
  conf = File.join(top, 'capacitor.config.json')
  abort 'Capacitor cookies or web requests are switched on: let the page ask again (scene.rb)' if File.exist?(conf) && File.read(conf) =~ /CapacitorHttp|CapacitorCookies/
  js = File.join(top, 'node_modules', '@capacitor', 'ios', 'Capacitor', 'Capacitor', 'assets', 'native-bridge.js')
  text = File.read(js)
  %w[isCookiesEnabled isHttpEnabled].each do |n|
    ask = "const #{n} = prompt(JSON.stringify(payload));"
    abort "Capacitor asks for #{n} another way now" unless text.scan(ask).length == 1
    text = text.sub(ask, "const #{n} = 'false';")
  end
  File.write(js, text)
end

def ready_for_xcode_27(proj, app, ios)
  no_questions_first(File.join(ios, '..', '..'))
  grp = proj.main_group.find_subpath('App', false) || proj.main_group
  %w[SceneDelegate.swift EdgeBridge.swift].each do |f|
    FileUtils.cp(File.join(__dir__, 'Scene', f), File.join(ios, 'App', f))
    app.add_file_references([grp.new_reference(f)])
  end
  # the page the window opens on is ours, which tells it where the clock and the home bar are (Scene/EdgeBridge.swift)
  board = File.join(ios, 'App', 'Base.lproj', 'Main.storyboard')
  was = 'customClass="CAPBridgeViewController" customModule="Capacitor"'
  text = File.read(board)
  abort 'the storyboard no longer opens on CAPBridgeViewController' unless text.scan(was).length == 1
  File.write(board, text.sub(was, 'customClass="EdgeBridge" customModule="App" customModuleProvider="target"'))
  plist = File.join(ios, 'App', 'Info.plist')
  info = Xcodeproj::Plist.read_from_path(plist)
  abort 'the storyboard the window comes out of has another name now' unless info['UIMainStoryboardFile'] == 'Main'
  info['UIApplicationSceneManifest'] = {
    'UIApplicationSupportsMultipleScenes' => false,
    'UISceneConfigurations' => { 'UIWindowSceneSessionRoleApplication' => [{
      'UISceneConfigurationName' => 'Default Configuration',
      'UISceneDelegateClassName' => '$(PRODUCT_MODULE_NAME).SceneDelegate',
      'UISceneStoryboardFile' => 'Main'
    }] }
  }
  Xcodeproj::Plist.write_to_path(info, plist)

  # Capacitor's own parts say iOS 14, which Xcode 27 no longer builds for and stops at. Both apps have said 15 all along, so no phone is left out by it.
  pods = File.join(ios, 'Pods', 'Pods.xcodeproj')
  abort 'no Pods project: this goes after cap sync' unless File.exist?(pods)
  parts = Xcodeproj::Project.open(pods)
  [[parts, true], [proj, false]].each do |p, save|
    (p.build_configurations + p.targets.flat_map(&:build_configurations)).each do |c|
      v = c.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
      c.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = OLDEST if v && Gem::Version.new(v) < Gem::Version.new(OLDEST)
    end
    p.save if save
  end
end
