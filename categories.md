---
layout: page
title: 카테고리
permalink: /categories.html
---

{% assign names = "나의 소개 및 커리어,코드잇 IT창업가 7기,롤퀘스트 창업 도전기,AI 활용 및 자동화,멘토링 및 회고,포트폴리오" | split: "," %}
{% for name in names %}
## {{ name }}
{% assign list = site.categories[name] %}
{% if list %}
{% for post in list %}- [{{ post.title }}]({{ post.url | relative_url }})
{% endfor %}
{% elsif name == "포트폴리오" %}
- [대표 포트폴리오]({{ '/portfolio.html' | relative_url }})
{% else %}
- 실제 기록을 검증한 뒤 올립니다.
{% endif %}
{% endfor %}
