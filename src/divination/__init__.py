from . import base
from . import tarot
from . import birthday
from . import name
from . import dream
from . import new_name
from . import plum_flower
from . import fate
from . import ziwei
from . import shaozi
from . import liuyao
from . import runes
from . import xiaoliuren
from . import guanyin
from . import numerology
from . import lenormand
from . import astrology
from . import almanac
from . import synastry
from . import cezi
from . import astro_dice
from . import maya
from . import qimen
from . import fusion
from . import fengshui
from . import oracle_book
from . import human_design
from .base import DivinationFactory

import logging

_logger = logging.getLogger("divination factory")
_logger.info(
    f"Loaded divination types: {list(DivinationFactory.divination_map.keys())}"
)
