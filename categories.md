---
layout: page
title: 카테고리
permalink: /categories.html
description: 함종식의 AI 창업 성장기 글을 주제별로 모아 본 페이지
---

글은 주제별로 아래 카테고리에 모여 있습니다.

{% for cat in site.categories %}
{% assign name = cat[0] %}
{% assign list = cat[1] %}
## {{ name }}

{% for post in list %}- [{{ post.title }}]({{ post.url | relative_url }}) <small>({{ post.date | date: "%Y-%m-%d" }})</small>
{% endfor %}

{% endfor %}
## 포트폴리오

- [대표 포트폴리오 — 롤퀘스트와 그 밖의 경험]({{ '/portfolio.html' | relative_url }})
