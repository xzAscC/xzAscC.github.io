#!/bin/sh
set -eu

bundle exec jekyll build
ruby _tests/domain_configuration_test.rb
ruby _tests/structural_content_test.rb
ruby _tests/project_template_test.rb
ruby _tests/prefix_project_test.rb
ruby _tests/coarse-graining_project_test.rb
ruby _tests/fcds_project_test.rb
ruby _tests/abstopk_project_test.rb
ruby _tests/self-reflection_project_test.rb
ruby _tests/cdn_integrity_test.rb
