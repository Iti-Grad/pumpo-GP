#!/bin/bash

# Script to merge all unit testing branches into unit-testing branch
# Usage: ./merge-unit-tests.sh

REPO_OWNER="Iti-Grad"
REPO_NAME="pumpo-GP"
TARGET_BRANCH="unit-testing"
TOKEN="${GITHUB_TOKEN}" # Make sure to set GITHUB_TOKEN environment variable

# Array of all unit testing branches
branches=(
  "unit_test_for_register_page"
  "unit_testing_for_AuthSuccess_page"
  "unit_testing_for_ClientProfile"
  "unit_testing_for_CoachDashboard_for_CheckIns"
  "unit_testing_for_CoachDetailsPage"
  "unit_testing_for_CoachesPage"
  "unit_testing_for_Community"
  "unit_testing_for_Connections"
  "unit_testing_for_CustomerAnalytics"
  "unit_testing_for_CustomerCheckIn-"
  "unit_testing_for_CustomerDashboard"
  "unit_testing_for_CustomerOverview-"
  "unit_testing_for_CustomerProfile"
  "unit_testing_for_CustomerProgress"
  "unit_testing_for_CustomerWorkouts"
  "unit_testing_for_LandingPage"
  "unit_testing_for_LoginImage"
  "unit_testing_for_Logs_for_CoachDashboard"
  "unit_testing_for_Nutrition_for_CoachDashboard"
  "unit_testing_for_OverView_for_CoachDashboard"
  "unit_testing_for_ProtectedRoute"
  "unit_testing_for_Reports_for_CoachDashboard-"
  "unit_testing_for_Settings"
  "unit_testing_for_Support"
  "unit_testing_for_Workouts_for_CoachDashboard"
  "unit_testing_for_coach_dashboard_for_checkins_for_ClientSelector"
  "unit_testing_for_coach-dashboard_for_chechins_for_WeeklyFeedback"
  "unit_testing_for_coach-dashboard_for_checkins_for_CoachFeedbackForm"
  "unit_testing_for_coach-dashboard_for_checkins_for_WeightChart"
  "unit_testing_for_coach-dashboard_for_clients_for_AddClientModal"
  "unit_testing_for_coach-dashboard_for_clients_for_ClientTable"
  "unit_testing_for_coach-dashboard_for_community_for_CoachingWidget"
  "unit_testing_for_coach-dashboard_for_community_for_CommentSection"
  "unit_testing_for_coach-dashboard_for_community_for_ConnectionButton"
  "unit_testing_for_coach-dashboard_for_community_for_CreatePost"
  "unit_testing_for_coach-dashboard_for_community_for_PostCard"
  "unit_testing_for_coach-dashboard_for_community_for_StatsWidget"
  "unit_testing_for_coach-dashboard_for_landing_for_CTASection"
  "unit_testing_for_coach-dashboard_for_landing_for_CoachCard"
  "unit_testing_for_coach-dashboard_for_landing_for_CoachesSection"
  "unit_testing_for_coach-dashboard_for_landing_for_FlipCardsSection"
  "unit_testing_for_coach-dashboard_for_landing_for_LandingFooter"
  "unit_testing_for_coach-dashboard_for_landing_for_LandingHero"
  "unit_testing_for_coach-dashboard_for_landing_for_LandingNavbar"
  "unit_testing_for_coach-dashboard_for_landing_for_OnboardingSection"
  "unit_testing_for_coach-dashboard_for_landing_for_SocialFeedSection"
  "unit_testing_for_coach-dashboard_for_landing_for_SocialProof"
  "unit_testing_for_coach-dashboard_for_landing_for_StatsSection"
  "unit_testing_for_coach-dashboard_for_landing_for_WorkoutLoggingSection"
  "unit_testing_for_coach-dashboard_for_logs_for_LogsHeader"
  "unit_testing_for_coach-dashboard_for_logs_for_NutritionCard"
  "unit_testing_for_coach-dashboard_for_logs_for_WorkoutCard"
  "unit_testing_for_coach-dashboard_for_nutrition_for_MacroPanel"
  "unit_testing_for_coach-dashboard_for_nutrition_for_MealBuilder"
  "unit_testing_for_coach-dashboard_for_nutrition_for_NutritionalNotes"
  "unit_testing_for_coach-dashboard_for_overview_for_ActivityList"
  "unit_testing_for_coach-dashboard_for_overview_for_QuickActions"
  "unit_testing_for_coach-dashboard_for_overview_for_StatCard"
  "unit_testing_for_coach-dashboard_for_payments_for_PaymentsFilterChips"
  "unit_testing_for_coach-dashboard_for_payments_for_PaymentsSummaryCards"
  "unit_testing_for_coach-dashboard_for_payments_for_PaymentsTable"
  "unit_testing_for_coach-dashboard_for_profile_for_ChipInput"
  "unit_testing_for_coach-dashboard_for_profile_for_ProfileBasicInfo"
  "unit_testing_for_coach-dashboard_for_profile_for_ProfileExpertise"
  "unit_testing_for_coach-dashboard_for_profile_for_ProfileSocialLinks"
  "unit_testing_for_coach-dashboard_for_workouts_for_AddExerciseModal"
  "unit_testing_for_coach-dashboard_for_workouts_for_DashboardSection"
  "unit_testing_for_coach-dashboard_for_workouts_for_ExerciseLibrary"
  "unit_testing_for_coach-dashboard_for_workouts_for_WorkoutPlanner"
  "unit_testing_for_coach-dashboard_profile_ProfileAvatarSection"
  "unit_testing_for_coach-dashboard-for_logs_for_ClientPanel"
  "unit_testing_for_coachDashboard_for_Clients"
  "unit_testing_for_coachProfile"
  "unit_testing_for_community_page"
  "unit_testing_for_index_for_CoachDashboard"
  "unit_testing_for_landing_page"
  "unit_testing_for_payments_for_coachDashboard"
  "unit_testing_for_verifyEmail"
  "unit_testing_for-_AddClient_for_coachDashboard"
  "unit_testing_for-coach-dashboard_for_workouts_for_EditExerciseModal"
  "unit_tesying_for_coach-dashboard_for_checkins_for_ProgressPhotos"
  "unit-_testing-_for-_-login-_page"
)

# Validate environment
if [ -z "$TOKEN" ]; then
  echo "ERROR: GITHUB_TOKEN environment variable is not set"
  echo "Please set it with: export GITHUB_TOKEN=your_github_token"
  exit 1
fi

echo "Starting merge of ${#branches[@]} unit testing branches into $TARGET_BRANCH..."
echo "Repository: $REPO_OWNER/$REPO_NAME"
echo "Target Branch: $TARGET_BRANCH"
echo "=========================================================="

# Counter for tracking progress
success=0
failed=0
skipped=0
conflict=0

for branch in "${branches[@]}"; do
  echo ""
  echo "[$((success + failed + skipped + conflict + 1))/${#branches[@]}] Processing: $branch"
  
  # Try to merge the branch
  response=$(curl -s -X POST \
    -H "Accept: application/vnd.github.v3+json" \
    -H "Authorization: token $TOKEN" \
    "https://api.github.com/repos/$REPO_OWNER/$REPO_NAME/merges" \
    -d "{\"base\":\"$TARGET_BRANCH\",\"head\":\"$branch\",\"commit_message\":\"Merge $branch into $TARGET_BRANCH\"}")
  
  # Check if merge was successful
  if echo "$response" | grep -q '"sha"'; then
    echo "  ✓ Merged successfully"
    ((success++))
  elif echo "$response" | grep -q '"message":"Validation Failed"'; then
    echo "  ⚠ Merge conflict or branch issue detected"
    ((conflict++))
  elif echo "$response" | grep -q 'Not Found'; then
    echo "  ⚠ Branch not found, skipping..."
    ((skipped++))
  else
    echo "  ✗ Failed to merge"
    # Uncomment below for debugging
    # echo "  Response: $response"
    ((failed++))
  fi
done

echo ""
echo "=========================================================="
echo "Merge Summary:"
echo "  ✓ Successful: $success"
echo "  ⚠ Conflicts/Issues: $conflict"
echo "  ⚠ Skipped: $skipped"
echo "  ✗ Failed: $failed"
echo "=========================================================="

# Exit with appropriate code
if [ $failed -gt 0 ]; then
  exit 1
else
  exit 0
fi
