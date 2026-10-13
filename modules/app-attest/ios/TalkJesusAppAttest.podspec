Pod::Spec.new do |s|
  s.name = 'TalkJesusAppAttest'
  s.version = '1.0.0'
  s.summary = 'Local Apple App Attest bridge for Talk to Jesus'
  s.description = s.summary
  s.license = { :type => 'MIT' }
  s.author = 'Talk to Jesus'
  s.homepage = 'https://talk-to-jesus-public.vercel.app'
  s.platforms = { :ios => '15.1' }
  s.source = { :git => 'https://github.com/Itspredy/Talk-Jesus--Frontend.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.{h,m,mm,swift}'
end
