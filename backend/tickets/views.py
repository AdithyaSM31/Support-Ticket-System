from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q, Avg
from django.db.models.functions import TruncDate
from .models import Ticket
from .serializers import TicketSerializer
import os
import requests
import json
import logging

logger = logging.getLogger(__name__)

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all().order_by('-created_at')
    serializer_class = TicketSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'description']

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category')
        priority = self.request.query_params.get('priority')
        status_param = self.request.query_params.get('status')

        if category:
            queryset = queryset.filter(category=category)
        if priority:
            queryset = queryset.filter(priority=priority)
        if status_param:
            queryset = queryset.filter(status=status_param)
        return queryset

class StatsView(APIView):
    def get(self, request):
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        
        # Calculate average tickets per day
        # This is a bit tricky with just aggregation if we want true "per day" over a range.
        # But a simple approximation is total / distinct days.
        # Or better: count per day, then avg that count.
        
        daily_counts = Ticket.objects.annotate(date=TruncDate('created_at')).values('date').annotate(count=Count('id')).aggregate(avg=Avg('count'))
        avg_tickets_per_day = daily_counts['avg'] or 0

        priority_breakdown = Ticket.objects.values('priority').annotate(count=Count('id'))
        category_breakdown = Ticket.objects.values('category').annotate(count=Count('id'))

        # Format breakdowns
        p_breakdown = {item['priority']: item['count'] for item in priority_breakdown}
        c_breakdown = {item['category']: item['count'] for item in category_breakdown}
        
        # Ensure all keys exist with 0 if needed (optional but good for frontend)
        for choice in Ticket.PRIORITY_CHOICES:
            if choice[0] not in p_breakdown:
                p_breakdown[choice[0]] = 0
        for choice in Ticket.CATEGORY_CHOICES:
            if choice[0] not in c_breakdown:
                c_breakdown[choice[0]] = 0

        return Response({
            "total_tickets": total_tickets,
            "open_tickets": open_tickets,
            "avg_tickets_per_day": round(avg_tickets_per_day, 1),
            "priority_breakdown": p_breakdown,
            "category_breakdown": c_breakdown
        })

class ClassifyView(APIView):
    def post(self, request):
        description = request.data.get('description', '')
        if not description:
            return Response({"error": "Description is required"}, status=status.HTTP_400_BAD_REQUEST)

        api_key = os.environ.get('GROQ_API_KEY')
        if not api_key:
             # Fallback or error if not configured. For now return generic response.
             return Response({"suggested_category": "general", "suggested_priority": "medium", "warning": "LLM API Key missing"}, status=status.HTTP_200_OK)

        prompt = f"""
        Analyze the following support ticket description and suggest a category (billing, technical, account, general) and a priority (low, medium, high, critical).
        
        Description: "{description}"
        
        Respond ONLY with a JSON object in this format:
        {{"suggested_category": "...", "suggested_priority": "..."}}
        """

        try:
            # Using Groq API
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }
            payload = {
                "messages": [{"role": "user", "content": prompt}],
                "model": os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b"),
                "response_format": {"type": "json_object"}
            }
            
            response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload, timeout=10)
            response.raise_for_status()
            
            result = response.json()
            content = result['choices'][0]['message']['content']
            
            # Clean up potential markdown formatting
            if content.startswith('```json'):
                content = content.replace('```json', '', 1)
            if content.startswith('```'):
                content = content.replace('```', '', 1)
            if content.endswith('```'):
                content = content[:-3]
            
            parsed = json.loads(content)
            
            return Response(parsed)
            
        except Exception as e:
            logger.error(f"LLM Classification failed: {e}")
            # Graceful degradation
            return Response({
                "suggested_category": "general", 
                "suggested_priority": "medium",
                "error": "Classification service unavailable"
            })
