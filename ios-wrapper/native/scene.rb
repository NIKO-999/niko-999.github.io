# The way an app has to start up when it is built with Xcode 27 (Scene/SceneDelegate.swift says why), added to the project `cap add ios` just made. Both apps use this one: Solva's and Solva Food's add-widgets.rb, and the simulated iPhone's popup-check.rb.
require 'xcodeproj'
require 'fileutils'

def start_with_a_scene(proj, app, ios)
  FileUtils.cp(File.join(__dir__, 'Scene', 'SceneDelegate.swift'), File.join(ios, 'App', 'SceneDelegate.swift'))
  grp = proj.main_group.find_subpath('App', false) || proj.main_group
  app.add_file_references([grp.new_reference('SceneDelegate.swift')])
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
end
