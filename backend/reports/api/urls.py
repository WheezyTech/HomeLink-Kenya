from rest_framework.routers import DefaultRouter

from .regulatory import RegulatoryCaseViewSet
from .views import PropertyReportViewSet

router = DefaultRouter()
router.register("cases", RegulatoryCaseViewSet, basename="regulatory-cases")
router.register("", PropertyReportViewSet, basename="reports")

urlpatterns = router.urls